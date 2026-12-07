import { createClient } from "@sanity/client";

/**
 * Read-only integrity check for the brand documents. API writes bypass Studio
 * validation, so CI runs this against the published dataset before a deploy.
 */
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "p5zu5azj";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const reserved = ["samsara", "svarga", "acasa", "outpace", "grove"];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-01-01",
  useCdn: false,
  perspective: "published",
});

const worlds = await client.fetch(
  `*[_type == "world"]{ _id, name, "slug": slug.current, city, status, featured, address, whatsapp }`
);

const errors = [];
const seen = new Map();

for (const world of worlds) {
  const slug = world.slug;

  if (!slug) {
    errors.push(`${world._id}: slug kosong`);
    continue;
  }

  if (!slugPattern.test(slug)) {
    errors.push(`${world._id}: slug tidak valid (${slug})`);
  }

  if (seen.has(slug)) {
    errors.push(`slug duplikat "${slug}": ${seen.get(slug)} + ${world._id}`);
  } else {
    seen.set(slug, world._id);
  }

  if (reserved.includes(slug) && world._id !== `world-${slug}`) {
    errors.push(`${world._id}: slug reserved "${slug}" dipakai brand lain`);
  }

  const isPublic = world.status === "active" && world.featured !== false;
  const hasLocation = Boolean(world.address || world.whatsapp);
  if (isPublic && hasLocation && !world.city) {
    errors.push(`${world._id}: city kosong untuk lokasi publik`);
  }
}

/*
 * Data legacy yang sudah dihapus dari schema tidak boleh muncul lagi. API writes
 * bypass Studio validation, so this is the guard that keeps the Studio clean.
 */
const legacy = await client.fetch(
  `*[_type == "world" && (
    defined(categories) || defined(sections) ||
    count(menuPanels[defined(layout)]) > 0
  )]{
    _id, name,
    "hasCategories": defined(categories),
    "hasSections": defined(sections),
    "layoutPanels": count(menuPanels[defined(layout)])
  }`
);
for (const world of legacy) {
  const fields = [
    world.hasCategories ? "categories" : null,
    world.hasSections ? "sections" : null,
    world.layoutPanels ? `menuPanels[].layout (${world.layoutPanels})` : null,
  ].filter(Boolean);
  errors.push(`${world._id}: field legacy masih ada — ${fields.join(", ")}`);
}

/* `career.brand` must be a reference; a plain string would silently lose the label. */
const careers = await client.fetch(
  `*[_type == "career" && defined(brand) && !defined(brand->_id)]{ _id, title }`
);
for (const career of careers) {
  errors.push(`${career._id}: career.brand bukan reference ke world (${career.title || "tanpa judul"})`);
}

if (errors.length) {
  console.error(`Sanity integrity failed for ${dataset}:`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Sanity integrity OK: ${worlds.length} brand, ${seen.size} slug unik (${dataset}).`
);
