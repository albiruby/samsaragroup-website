"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

/** Brands listed before a search; the rest are behind "See all" and the search field. */
const MAX_BRANDS = 6;

/** Previews beyond this many load only when their brand is highlighted. */
const PRELOADED_PREVIEWS = 6;

function matches(value, query) {
  return String(value || "").toLowerCase().includes(query);
}

/**
 * The BRANDS dropdown: the first MAX_BRANDS brands on the left, grouped by the category
 * set in the Studio. Search covers every brand and scrolls inside the same height; the highlighted brand's photo and speciality sit on
 * the right. It mounts when the dropdown opens, so its state always starts fresh.
 */
export default function BrandsPanel({ categories, seeAllLabel, emptyLabel, pathname, onNavigate }) {
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState(null);

  const total = new Set(categories.flatMap((c) => (c.brands ?? []).map((brand) => brand.href))).size;

  const groups = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const found = categories
      .map((category) => ({
        name: category.name,
        brands: (category.brands ?? [])
          .filter(
            (brand) =>
              !normalized ||
              matches(category.name, normalized) ||
              matches(brand.label, normalized) ||
              matches(brand.speciality, normalized)
          )
          .map((brand) => ({ ...brand, key: `${category.name}|${brand.href}` })),
      }))
      .filter((group) => group.brands.length > 0);
    if (normalized) return found;

    const listed = new Set(found.flatMap((group) => group.brands).slice(0, MAX_BRANDS));
    return found
      .map((group) => ({ ...group, brands: group.brands.filter((brand) => listed.has(brand)) }))
      .filter((group) => group.brands.length > 0);
  }, [categories, query]);

  const brands = groups.flatMap((group) => group.brands);
  const active =
    brands.find((brand) => brand.key === activeKey) ??
    brands.find((brand) => brand.href === pathname) ??
    brands[0];
  const searching = query.trim() !== "";

  return (
    <div
      id="desktop-brands-panel"
      role="region"
      aria-label="Brands menu"
      className="flex max-h-[calc(100dvh-7rem)] w-[min(540px,calc(100vw-2rem))] flex-col overflow-hidden border border-outline-variant bg-surface text-on-surface shadow-[0_24px_48px_-24px_rgba(28,28,23,0.55)]"
    >
      <div className="flex min-h-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div role="search" className="relative shrink-0 border-b border-outline-variant">
            <label htmlFor="desktop-brand-search" className="sr-only">
              Search brands
            </label>
            <input
              id="desktop-brand-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search brands"
              autoComplete="off"
              spellCheck="false"
              className="desktop-brand-search h-10 w-full bg-transparent pl-5 pr-20 font-body text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 h-8 -translate-y-1/2 px-3 font-label text-label-md text-on-surface-variant transition-colors hover:text-on-surface"
              >
                Clear
              </button>
            ) : null}
            <p className="sr-only" aria-live="polite">
              {searching ? `${brands.length} ${brands.length === 1 ? "brand" : "brands"} found` : ""}
            </p>
          </div>

          <div className="max-h-[240px] min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {groups.map((group) => (
              <section key={group.name} aria-label={group.name}>
                {group.brands.map((brand, index) => {
                  const isActive = brand.key === active?.key;
                  return (
                    <Link
                      key={brand.key}
                      href={brand.href}
                      onClick={onNavigate}
                      onMouseEnter={() => setActiveKey(brand.key)}
                      onFocus={() => setActiveKey(brand.key)}
                      aria-current={brand.href === pathname ? "page" : undefined}
                      aria-label={[brand.label, group.name, brand.speciality].filter(Boolean).join(", ")}
                      className={`flex min-h-[40px] items-center justify-between gap-4 px-5 py-1.5 ${
                        isActive ? "bg-surface-container-high" : ""
                      }`}
                    >
                      <span
                        style={isActive ? { color: brand.color } : undefined}
                        className="truncate font-body text-body-md font-medium leading-[1.3] text-on-surface"
                      >
                        {brand.label}
                      </span>
                      {index === 0 ? (
                        <span className="truncate font-label text-label-md text-on-surface-variant">
                          {group.name}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </section>
            ))}
            {!brands.length ? (
              <p className="px-5 py-4 font-body text-body-sm text-on-surface-variant">
                {searching
                  ? `No brand matches “${query.trim()}”. Try a name, a category, or a speciality.`
                  : emptyLabel || "No brands yet"}
              </p>
            ) : null}
          </div>
        </div>

        {active ? (
          <Link
            href={active.href}
            onClick={onNavigate}
            tabIndex={-1}
            aria-hidden="true"
            className="flex min-h-[240px] w-[40%] shrink-0 flex-col border-l border-outline-variant"
          >
            <span className="relative block min-h-0 flex-1 overflow-hidden bg-surface-container-high">
              {brands
                .filter((brand, index) => brand.preview && (index < PRELOADED_PREVIEWS || brand === active))
                .map((brand) => (
                  <img
                    key={brand.key}
                    src={brand.preview}
                    alt=""
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 motion-reduce:transition-none ${
                      brand === active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
            </span>
            <span className="block px-4 py-2.5 font-body text-label-md text-on-surface-variant">
              {active.speciality}
            </span>
          </Link>
        ) : null}
      </div>

      {seeAllLabel ? (
        <Link
          href="/brands"
          onClick={onNavigate}
          className="block shrink-0 border-t border-outline-variant px-5 py-2.5 font-label text-label-md text-on-surface transition-colors hover:bg-surface-container-high"
        >
          {total > MAX_BRANDS ? `See all ${total} brands` : seeAllLabel}
        </Link>
      ) : null}
    </div>
  );
}
