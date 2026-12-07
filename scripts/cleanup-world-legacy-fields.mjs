#!/usr/bin/env node
/**
 * One-off cleanup: remove the legacy fields that are still stored on `world`
 * documents but are no longer defined in the Studio schema or read by the site.
 *
 *   - `categories`            replaced by the BRANDS Dropdown document
 *   - `sections`              replaced by the explicit top-level fields
 *   - `menuPanels[].layout`   replaced by the per-brand `menuStyle` field
 *
 * Default is a dry run. Pass --apply to write. A JSON backup of every matching
 * document is written before the first mutation, so the cleanup can be undone.
 *
 * Usage:
 *   node scripts/cleanup-world-legacy-fields.mjs
 *   node scripts/cleanup-world-legacy-fields.mjs --dataset=production --apply
 */
import { createClient } from "@sanity/client";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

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

const has = (value) => Array.isArray(value) && value.length > 0;

/**
 * A section may only be dropped when its content already lives on the matching
 * top-level field. This is the same guard the old migration uses, so a document
 * that was never fully migrated is left alone instead of silently losing copy.
 */
function unresolvedSections(doc) {
  const sections = Array.isArray(doc.sections) ? doc.sections : [];
  const missing = [];
  for (const section of sections) {
    if (section?.type === "text" && !doc.description?.trim()) missing.push("text -> description");
    if (section?.type === "specs" && !has(doc.specifications)) missing.push("specs -> specifications");
    if (section?.type === "features" && !has(doc.features)) missing.push("features -> features");
    if (section?.type === "menu" && !has(doc.menuPanels)) missing.push("menu -> menuPanels");
    if (section?.type === "map" && (typeof doc.mapLat !== "number" || typeof doc.mapLng !== "number")) {
      missing.push("map -> mapLat/mapLng");
    }
  }
  return missing;
}

function panelPaths(doc) {
  const panels = Array.isArray(doc.menuPanels) ? doc.menuPanels : [];
  return panels
    .filter((panel) => panel && Object.hasOwn(panel, "layout"))
    .map((panel) => {
      if (!/^[A-Za-z0-9_-]+$/.test(panel._key || "")) {
        throw new Error(`${doc._id}: menu panel has an unsafe _key (${panel._key})`);
      }
      return `menuPanels[_key=="${panel._key}"].layout`;
    });
}

const docs = await client.fetch(
  `*[_type == "world"] | order(order asc, name asc) {
    _id, name, "slug": slug.current, description,
    specifications, features, menuPanels,
    mapLat, mapLng,
    categories, sections
  }`
);

const plan = [];
for (const doc of docs) {
  const unset = [];
  if (Object.hasOwn(doc, "categories")) unset.push("categories");
  if (Object.hasOwn(doc, "sections")) unset.push("sections");
  const layoutPaths = panelPaths(doc);

  const missing = doc.sections ? unresolvedSections(doc) : [];
  if (missing.length) {
    console.error(`Refusing to touch ${doc.slug || doc._id}: ${missing.join(", ")}`);
    process.exit(1);
  }

  if (!unset.length && !layoutPaths.length) continue;
  plan.push({ id: doc._id, name: doc.name || doc.slug || doc._id, unset: [...unset, ...layoutPaths] });
}

console.log(`dataset=${dataset} worlds=${docs.length} apply=${apply}`);
for (const row of plan) {
  const top = row.unset.filter((entry) => !entry.includes("["));
  const nested = row.unset.length - top.length;
  console.log(
    `- ${row.name}: ${[...top, nested ? `${nested} menu panel layout` : null].filter(Boolean).join(", ")}`
  );
}

if (!plan.length) {
  console.log("nothing to clean.");
  process.exit(0);
}

if (!apply) {
  console.log(`dry run: would clean ${plan.length} document(s). Add --apply to write.`);
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const backupPath = path.join(os.tmpdir(), `samsara-legacy-fields-cleanup-${stamp}.json`);
const backup = docs.filter((doc) => plan.some((row) => row.id === doc._id));
fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2));
console.log(`backup: ${backupPath}`);

await client.mutate(plan.map((row) => ({ patch: { id: row.id, unset: row.unset } })));
console.log(`cleaned ${plan.length} document(s).`);

const leftover = await client.fetch(
  `count(*[_type == "world" && (
    defined(categories) || defined(sections) ||
    count(menuPanels[defined(layout)]) > 0
  )])`
);
console.log(`verify: ${leftover} world document(s) still carry a legacy field`);
process.exit(leftover === 0 ? 0 : 1);
