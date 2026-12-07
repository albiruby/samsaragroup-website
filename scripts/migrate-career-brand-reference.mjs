#!/usr/bin/env node
/**
 * One-off migration: turn the old `career.brand` string into a reference to the
 * matching `world` document.
 *
 *   "samsara" -> {_type: "reference", _ref: "world-samsara"}
 *   "group"   -> remove the field (group-level role)
 *
 * Default is a dry run. Pass --apply to write.
 *
 * Usage:
 *   node scripts/migrate-career-brand-reference.mjs
 *   node scripts/migrate-career-brand-reference.mjs --dataset=staging --apply
 */
import { createClient } from "@sanity/client";

const flag = (name) => process.argv.includes(`--${name}`);
const value = (name, fallback) => {
  const hit = process.argv.find((arg) => arg.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const dataset = value("dataset", "staging");
const apply = flag("apply");
const projectId = process.env.SANITY_PROJECT_ID || "p5zu5azj";
const token = process.env.SANITY_AUTH_TOKEN || process.env.SANITY_WRITE_TOKEN;

if (!token) {
  console.error("SANITY_AUTH_TOKEN (or SANITY_WRITE_TOKEN) is required.");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-10-01",
  token,
  useCdn: false,
});

const worlds = await client.fetch(
  `*[_type == "world"]{ _id, name, "slug": slug.current } | order(order asc)`
);
const bySlug = new Map(worlds.filter((world) => world.slug).map((world) => [world.slug, world]));

const careers = await client.fetch(
  `*[_type == "career" && defined(brand) && !defined(brand._ref)]{
    _id, title, brand
  } | order(title asc)`
);

const plan = [];
for (const career of careers) {
  const brand = String(career.brand || "").trim().toLowerCase();
  if (!brand || brand === "group") {
    plan.push({ id: career._id, title: career.title, unset: ["brand"], label: "group role" });
    continue;
  }
  const world = bySlug.get(brand);
  if (!world) {
    console.error(`Refusing to guess: ${career._id} (${career.title}) has brand="${career.brand}"`);
    process.exit(1);
  }
  plan.push({
    id: career._id,
    title: career.title,
    set: { brand: { _type: "reference", _ref: world._id } },
    label: world.name,
  });
}

console.log(`dataset=${dataset} careers with string brand=${careers.length} apply=${apply}`);
for (const row of plan) {
  console.log(`- ${row.title || row.id}: ${row.label}`);
}

if (!plan.length) {
  console.log("nothing to migrate.");
  process.exit(0);
}

if (!apply) {
  console.log(`dry run: would migrate ${plan.length} document(s). Add --apply to write.`);
  process.exit(0);
}

await client.mutate(
  plan.map((row) => ({
    patch: {
      id: row.id,
      ...(row.set ? { set: row.set } : {}),
      ...(row.unset ? { unset: row.unset } : {}),
    },
  }))
);
console.log(`migrated ${plan.length} document(s).`);

const leftover = await client.fetch(
  `count(*[_type == "career" && defined(brand) && !defined(brand._ref)])`
);
console.log(`verify: ${leftover} career document(s) still use a string brand`);
process.exit(leftover === 0 ? 0 : 1);
