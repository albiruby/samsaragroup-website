import { formatHours, groupLocationsByCity } from "./locations.js";

export const CONTACT_PAGE_SIZE = 5;

function searchableText(location) {
  return [
    location.brand,
    location.city,
    location.label,
    location.address,
    location.whatsappDisplay,
    formatHours(location.hours),
  ]
    .map((value) => String(value || "").toLowerCase())
    .join(" ");
}

/**
 * Keeps the first-seen city order of the directory without rendering city
 * headings. Rows from the same city stay together, so a flat list does not
 * interleave Bogor/Sukabumi/... just because the CMS order does.
 */
export function orderLocationsByCity(locations) {
  return groupLocationsByCity(locations).flatMap((group) => group.locations);
}

/**
 * Search runs over the same fields a visitor can see in a row, so filtering
 * never hides a location for a reason the interface does not explain.
 */
export function filterLocations(locations, query) {
  const normalized = String(query || "").trim().toLowerCase();
  if (!normalized) return locations || [];
  return (locations || []).filter((location) =>
    searchableText(location).includes(normalized)
  );
}

/**
 * One page is five rows. An out-of-range page is clamped instead of rendering
 * an empty slice, which keeps the pager stable after a search narrows results.
 */
export function paginateLocations(
  locations,
  page,
  pageSize = CONTACT_PAGE_SIZE
) {
  const total = locations?.length || 0;
  const pageCount = total === 0 ? 0 : Math.ceil(total / pageSize);
  const safePage = pageCount === 0 ? 0 : Math.min(Math.max(page, 0), pageCount - 1);
  const start = safePage * pageSize;

  return {
    page: safePage,
    pageCount,
    start,
    end: Math.min(start + pageSize, total),
    locations: (locations || []).slice(start, start + pageSize),
  };
}
