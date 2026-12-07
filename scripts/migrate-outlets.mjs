import { createClient } from "@sanity/client";
import fs from "node:fs";
import path from "node:path";

/**
 * Adds `world.outlets[]` to the three established brands from the legacy
 * top-level address/WhatsApp/map fields. Safe to re-run: a brand that already has
 * outlets is skipped.
 *
 * Usage:
 *   SANITY_WRITE_TOKEN=... node scripts/migrate-outlets.mjs
 *   SANITY_WRITE_TOKEN=... node scripts/migrate-outlets.mjs --apply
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

function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

function parseHours(value) {
  const text = String(value || "").trim();
  if (!text) return [];

  const rows = text
    .split(/[\u00b7\u2022\n]+/)
    .map((part, index) => {
      const colon = part.indexOf(":");
      if (colon < 0) return null;
      return {
        _key: `hours-${index}`,
        _type: "hoursRow",
        label: part.slice(0, colon).trim(),
        value: part.slice(colon + 1).trim(),
      };
    })
    .filter((row) => row?.label && row?.value);

  return rows.length
    ? rows
    : [{ _key: "hours-0", _type: "hoursRow", label: "Hours", value: text }];
}

const worlds = await client.fetch(
  `*[_type == "world"] | order(order asc, name asc) {
    _id, name, "slug": slug.current, status, featured, order,
    address, whatsapp, mapLat, mapLng, mapZoom,
    "outlets": outlets[]{ _key, label, city, active }
  }`
);
const contact = await client.fetch(`*[_id == "contactInfo"][0]{ hours }`);

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = path.join(
  process.env.TEMP || ".",
  `samsara-outlets-backup-${stamp}.json`
);
fs.writeFileSync(
  backupPath,
  JSON.stringify({ exportedAt: new Date().toISOString(), worlds, contact }, null, 2)
);

const patches = [];
for (const world of worlds) {
  const meta = CITY[world.slug];
  if (!meta || !world.address) continue;
  if ((world.outlets || []).length) {
    console.log(`skip ${world._id}: already has outlets`);
    continue;
  }

  const outlet = {
    _key: `outlet-${world.slug}-${meta.city.toLowerCase()}`,
    _type: "outlet",
    label: meta.label,
    city: meta.city,
    address: world.address,
    whatsappDisplay: world.whatsapp || "",
    whatsappNumber: normalizePhone(world.whatsapp),
    hours: parseHours(contact?.hours),
    ...(Number.isFinite(world.mapLat) ? { mapLat: world.mapLat } : {}),
    ...(Number.isFinite(world.mapLng) ? { mapLng: world.mapLng } : {}),
    mapZoom: Number.isFinite(world.mapZoom) ? world.mapZoom : 16,
    active: true,
  };

  patches.push({ id: world._id, outlet });
}

console.log(`Backup written: ${backupPath}`);
console.log(`Outlets to add: ${patches.length}`);
for (const { id, outlet } of patches) {
  console.log(
    `- ${id}: ${outlet.label} / ${outlet.city} / ${outlet.whatsappDisplay} / ${outlet.hours
      .map((row) => `${row.label}=${row.value}`)
      .join(" | ")}`
  );
}

if (!apply) {
  console.log("Dry run only. Re-run with --apply to write to Sanity.");
  process.exit(0);
}

for (const { id, outlet } of patches) {
  await client.patch(id).set({ outlets: [outlet] }).commit();
  console.log(`patched ${id}`);
}

console.log("Outlet migration complete.");
