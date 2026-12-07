import { BRAND_PAGES } from "./brand-pages.js";
import { isSafeSlug } from "./site.js";

/**
 * Fallback hours for the five established brands. New outlets should carry their
 * own hours in the CMS; this is only used when a brand document predates the
 * outlets field or when the CMS cannot be reached at all.
 */
export const DEFAULT_HOURS = [
  { label: "Mon–Sat", value: "09:00–18:00" },
  { label: "Sun", value: "By appointment" },
];

const CITY_BY_SLUG = {
  samsara: { city: "Bogor", label: "Bogor" },
  svarga: { city: "Sukabumi", label: "Sukabumi" },
  acasa: { city: "Bogor", label: "Ciawi" },
};

const CITY_HINTS = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Denpasar",
  "Bali",
  "Singapore",
  "Sukabumi",
  "Bogor",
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

function cityFromAddress(address) {
  const text = String(address || "").toLowerCase();
  if (!text) return "";
  return CITY_HINTS.find((city) => text.includes(city.toLowerCase())) || "";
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

export function waHref(outlet) {
  const number = outlet?.whatsappNumber || normalizePhone(outlet?.whatsappDisplay);
  return number ? `https://wa.me/${number}` : null;
}

export function mapsHref(outlet) {
  const coords = outlet?.coords;
  if (coords) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  }
  if (outlet?.address) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(outlet.address)}`;
  }
  return null;
}

function outletFromRaw(world, raw, index) {
  const slug = slugOf(world);
  const fallback = CITY_BY_SLUG[slug] || {};
  const address = raw?.address?.trim() || "";
  const city =
    raw?.city?.trim() || fallback.city || cityFromAddress(address) || "Other";
  const label = raw?.label?.trim() || fallback.label || city;
  const display =
    raw?.whatsappDisplay?.trim() || world?.whatsapp?.trim() || "";
  const number = normalizePhone(raw?.whatsappNumber || display);
  const coords =
    coordsOf(raw?.mapLat, raw?.mapLng) ||
    coordsOf(world?.mapLat, world?.mapLng);

  return {
    id: `${world?._id || slug || "brand"}-${raw?._key || index}`,
    brand: world?.name?.trim() || slug || "Brand",
    brandSlug: slug,
    brandHref: isSafeSlug(slug) ? `/${slug}` : "/brands",
    label,
    city,
    address,
    whatsappDisplay: display || number || "",
    whatsappNumber: number,
    hours: (raw?.hours || []).filter((row) => row?.label && row?.value),
    coords,
    mapZoom: Number.isFinite(raw?.mapZoom) ? raw.mapZoom : 16,
    active: raw?.active !== false,
  };
}

function legacyOutlet(world, config, worldLike) {
  const slug = slugOf(world) || config?.slug || "";
  const meta = CITY_BY_SLUG[slug] || {};
  const address = world?.address?.trim() || config?.address?.trim() || "";
  const display = world?.whatsapp?.trim() || config?.whatsapp?.trim() || "";
  const coords =
    coordsOf(world?.mapLat, world?.mapLng) ||
    coordsOf(config?.coords?.lat, config?.coords?.lng);
  const hours = (world?.hours || []).filter((row) => row?.label && row?.value);

  if (!address && !display) return null;

  return outletFromRaw(
    worldLike,
    {
      _key: "legacy",
      label: meta.label,
      city: meta.city || cityFromAddress(address) || "Other",
      address,
      whatsappDisplay: display,
      hours: hours.length ? hours : DEFAULT_HOURS,
      mapLat: coords?.lat,
      mapLng: coords?.lng,
      mapZoom: world?.mapZoom,
      active: true,
    },
    0
  );
}

/**
 * One brand can have many outlets. Explicit outlets win; a document that has not
 * been migrated yet still renders its legacy single address/WhatsApp as one
 * outlet, so deploying the page cannot blank the contact section.
 */
export function outletsForWorld(world, config) {
  const slug = slugOf(world) || config?.slug || "";
  const worldLike = world || {
    name: config?.name || slug,
    slug,
  };
  const rawOutlets = Array.isArray(world?.outlets) ? world.outlets : [];

  if (rawOutlets.length) {
    return rawOutlets
      .filter((outlet) => outlet && outlet.active !== false)
      .map((outlet, index) => outletFromRaw(worldLike, outlet, index))
      .filter((outlet) => outlet.address || outlet.whatsappDisplay);
  }

  const legacy = legacyOutlet(world, config, worldLike);
  return legacy ? [legacy] : [];
}

export function outletsFromWorlds(worlds) {
  return (worlds || []).flatMap((world) => {
    const slug = slugOf(world);
    return outletsForWorld(world, BRAND_PAGES[slug]);
  });
}

/**
 * Used only when Sanity cannot be reached. It mirrors the three locations that
 * were public before the outlets migration; a successful query with zero outlets
 * deliberately renders the empty state instead.
 */
export function contactFallbackOutlets() {
  return ["samsara", "svarga", "acasa"]
    .map((slug) => {
      const config = BRAND_PAGES[slug];
      if (!config) return null;
      const meta = CITY_BY_SLUG[slug] || {};
      const coords = coordsOf(config.coords?.lat, config.coords?.lng);
      return outletFromRaw(
        { _id: `fallback-${slug}`, name: config.name, slug },
        {
          _key: "legacy",
          label: meta.label,
          city: meta.city || cityFromAddress(config.address) || "Other",
          address: config.address,
          whatsappDisplay: config.whatsapp,
          hours: DEFAULT_HOURS,
          mapLat: coords?.lat,
          mapLng: coords?.lng,
          mapZoom: 16,
          active: true,
        },
        0
      );
    })
    .filter(Boolean)
    .filter((outlet) => outlet.address || outlet.whatsappDisplay);
}

/**
 * The contact page owns one card per brand, not per outlet. A brand with several
 * locations keeps them inside the same card, in the order the editor arranged
 * them in the Studio.
 */
export function groupOutletsByBrand(outlets) {
  const groups = new Map();
  for (const outlet of outlets || []) {
    const key = outlet.brandSlug || outlet.brand;
    if (!groups.has(key)) {
      groups.set(key, {
        brandSlug: outlet.brandSlug,
        brand: outlet.brand,
        brandHref: outlet.brandHref,
        outlets: [],
      });
    }
    groups.get(key).outlets.push(outlet);
  }
  return Array.from(groups.values());
}
