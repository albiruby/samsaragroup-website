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

/**
 * Groups the visible slice by city while keeping the full city count for the
 * heading. A group that continues from an earlier page is flagged so the count
 * does not look wrong on the current page.
 */
export function pageGroups(locations, page, pageSize = CONTACT_PAGE_SIZE) {
  const allGroups = groupLocationsByCity(locations);
  const byKey = new Map(allGroups.map((group) => [group.key, group]));
  const pagination = paginateLocations(locations, page, pageSize);

  const groups = groupLocationsByCity(pagination.locations).map((group) => {
    const full = byKey.get(group.key);
    const firstIndex = full.locations.findIndex(
      (location) => location.id === group.locations[0].id
    );
    const lastIndex = full.locations.findIndex(
      (location) => location.id === group.locations.at(-1).id
    );

    return {
      ...group,
      total: full.locations.length,
      continued: firstIndex > 0,
      hasMore: lastIndex < full.locations.length - 1,
    };
  });

  return { ...pagination, groups };
}
