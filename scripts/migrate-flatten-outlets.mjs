import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";

/**
 * Flattens the short-lived `world.outlets[]` array into the world document's own
 * location fields, then removes the array. One document becomes one location.
 *
 * Usage:
 *   SANITY_WRITE_TOKEN=... node scripts/migrate-flatten-outlets.mjs
 *   SANITY_WRITE_TOKEN=... node scripts/migrate-flatten-outlets.mjs --apply
 */
const token = process.env.SANITY_WRITE_TOKEN;
if (!token) {
  console.error(
    "SANITY_WRITE_TOKEN is required. Load it from .config/opencode/sanity-write.env or set it in the shell."
  );
  process.exit(1);
}

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "p5zu5azj";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const apply = process.argv.includes("--apply");

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-09-19",
  token,
  useCdn: false,
  perspective: "published",
});

const CITY = {
  samsara: { city: "Bogor", label: "Bogor" },
  svarga: { city: "Sukabumi", label: "Sukabumi" },
  acasa: { city: "Bogor", label: "Ciawi" },
};

function firstOutlet(world) {
  return Array.isArray(world.outlets) ? world.outlets[0] : null;
}

function buildPatch(world, outlet) {
  const fallback = CITY[world.slug] || {};
  const patch = {};

  const city = world.city || outlet?.city || fallback.city;
  if (city) patch.city = city;

  const label = world.locationLabel || outlet?.label || fallback.label;
  if (label) patch.locationLabel = label;

  if (!world.address && outlet?.address) patch.address = outlet.address;
  if (!world.whatsapp && outlet?.whatsappDisplay) {
    patch.whatsapp = outlet.whatsappDisplay;
  }

  const hours = world.hours?.length ? world.hours : outlet?.hours;
  if (!world.hours?.length && hours?.length) patch.hours = hours;

  if (!Number.isFinite(world.mapLat) && Number.isFinite(outlet?.mapLat)) {
    patch.mapLat = outlet.mapLat;
  }
  if (!Number.isFinite(world.mapLng) && Number.isFinite(outlet?.mapLng)) {
    patch.mapLng = outlet.mapLng;
  }
  if (!Number.isFinite(world.mapZoom) && Number.isFinite(outlet?.mapZoom)) {
    patch.mapZoom = outlet.mapZoom;
  }

  return patch;
}

const worlds = await client.fetch(
  `*[_type == "world"] | order(order asc, name asc) {
    _id, name, "slug": slug.current,
    city, locationLabel, address, whatsapp, mapLat, mapLng, mapZoom,
    "hours": hours[]{ _key, label, value },
    "outlets": outlets[]{ _key, label, city, address, whatsappDisplay, whatsappNumber,
      "hours": hours[]{ _key, label, value }, mapLat, mapLng, mapZoom, active }
  }`
);

const drafts = await client.fetch(
  `*[_id in path("drafts.**") && _type == "world"] {
    _id, name, "slug": slug.current,
    city, locationLabel, address, whatsapp, mapLat, mapLng, mapZoom,
    "hours": hours[]{ _key, label, value },
    "outlets": outlets[]{ _key, label, city, address, whatsappDisplay, whatsappNumber,
      "hours": hours[]{ _key, label, value }, mapLat, mapLng, mapZoom, active }
  }`
);

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = path.join(
  process.env.TEMP || ".",
  `samsara-flatten-outlets-backup-${stamp}.json`
);
fs.writeFileSync(
  backupPath,
  JSON.stringify(
    { exportedAt: new Date().toISOString(), worlds, drafts },
    null,
    2
  )
);

const plan = [];
for (const world of worlds) {
  const outlet = firstOutlet(world);
  const patch = buildPatch(world, outlet);
  const needsUnset = Array.isArray(world.outlets) && world.outlets.length > 0;
  if (!needsUnset && !Object.keys(patch).length) continue;
  plan.push({ id: world._id, name: world.name, patch, needsUnset });
}

for (const world of drafts) {
  const outlet = firstOutlet(world);
  const patch = buildPatch(world, outlet);
  const needsUnset = Array.isArray(world.outlets) && world.outlets.length > 0;
  if (!needsUnset && !Object.keys(patch).length) continue;
  plan.push({ id: world._id, name: world.name, patch, needsUnset });
}

console.log(`Backup written: ${backupPath}`);
console.log(`Documents to update: ${plan.length}`);
for (const item of plan) {
  const fields = Object.keys(item.patch);
  console.log(
    `- ${item.id}: ${item.needsUnset ? "unset outlets" : "no outlets"}${
      fields.length ? `, set ${fields.join(", ")}` : ""
    }`
  );
}

if (!apply) {
  console.log("Dry run only. Re-run with --apply to write to Sanity.");
  process.exit(0);
}

for (const item of plan) {
  let mutation = client.patch(item.id);
  if (Object.keys(item.patch).length) mutation = mutation.set(item.patch);
  if (item.needsUnset) mutation = mutation.unset(["outlets"]);
  await mutation.commit();
  console.log(`patched ${item.id}`);
}

const remaining = await client.fetch(
  `count(*[_type == "world" && defined(outlets)])`
);
console.log(`Documents still carrying outlets: ${remaining}`);
console.log("Flatten migration complete.");
