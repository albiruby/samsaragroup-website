import { BRAND_PAGES } from "./brand-pages.js";
import { isSafeSlug } from "./site.js";

/**
 * Fallback hours for the five established brands. New documents should carry
 * their own hours; this keeps a page readable when the CMS cannot be reached.
 */
export const DEFAULT_HOURS = [
  { label: "Mon–Sat", value: "09:00–18:00" },
  { label: "Sun", value: "By appointment" },
];

function slugOf(world) {
  const value = world?.slug;
  if (typeof value === "string") return value;
  return value?.current || "";
}

function coordsOf(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

/**
 * wa.me needs the international form without punctuation. Existing CMS numbers
 * are stored for display ("+62 852-…", "0813-…"), so normalize on read rather
 * than asking editors to maintain a second copy.
 */
export function normalizePhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function waHref(location) {
  const number =
    location?.whatsappNumber || normalizePhone(location?.whatsappDisplay);
  return number ? `https://wa.me/${number}` : null;
}

export function mapsHref(location) {
  const coords = location?.coords;
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  }
  if (location?.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address)}`;
  }
  return null;
}

/**
 * One world is one location. CMS fields win; the per-brand config is the floor
 * used when a field is empty or the CMS is unreachable.
 */
export function locationForWorld(world, config) {
  const slug = slugOf(world) || config?.slug || "";
  const address = world?.address?.trim() || config?.address?.trim() || "";
  const display = world?.whatsapp?.trim() || config?.whatsapp?.trim() || "";

  if (!address && !display) return null;

  const city = world?.city?.trim() || config?.city?.trim() || "";
  const label = world?.locationLabel?.trim() || city;
  const coords =
    coordsOf(world?.mapLat, world?.mapLng) ||
    coordsOf(config?.coords?.lat, config?.coords?.lng);
  const hours = (world?.hours || []).filter((row) => row?.label && row?.value);
  const mapZoom = Number.isFinite(world?.mapZoom)
    ? world.mapZoom
    : Number.isFinite(config?.mapZoom)
      ? config.mapZoom
      : 16;

  return {
    id: world?._id || slug || "location",
    brand: world?.name?.trim() || config?.name?.trim() || slug || "Brand",
    brandSlug: slug,
    brandHref: isSafeSlug(slug) ? `/${slug}` : "/brands",
    city,
    label,
    address,
    whatsappDisplay: display,
    whatsappNumber: normalizePhone(display),
    // A real world owns its hours: never invent opening times for a new
    // location. DEFAULT_HOURS is only for the offline brand-config fallback.
    hours: hours.length ? hours : world ? [] : DEFAULT_HOURS,
    coords,
    mapZoom,
  };
}

export function locationsFromWorlds(worlds) {
  return (worlds || [])
    .map((world) => locationForWorld(world, BRAND_PAGES[slugOf(world)]))
    .filter(Boolean);
}

/**
 * Directory groups, in first-seen order. The contact page uses one heading per
 * city instead of a filter, so a new branch only needs a `city` value.
 */
export function groupLocationsByCity(locations) {
  const groups = new Map();
  for (const location of locations || []) {
    const city = (location.city || location.label || "").trim() || "Other";
    const key = city.toLowerCase();
    if (!groups.has(key)) groups.set(key, { key, city, locations: [] });
    groups.get(key).locations.push(location);
  }
  return [...groups.values()];
}

/** One compact line for hours: "Mon–Sat: 09:00–18:00 · Sun: By appointment". */
export function formatHours(hours) {
  return (hours || [])
    .filter((row) => row?.label && row?.value)
    .map((row) => `${row.label}: ${row.value}`)
    .join(" · ");
}

/**
 * Used only when Sanity cannot be reached. It mirrors the three locations that
 * were public before the flat-location migration; a successful query with zero
 * locations deliberately renders the empty state instead.
 */
export function contactFallbackLocations() {
  return ["samsara", "svarga", "acasa"]
    .map((slug) => locationForWorld(null, BRAND_PAGES[slug]))
    .filter(Boolean);
}
