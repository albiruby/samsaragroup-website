"use client";

import { useMemo, useRef, useState } from "react";
import { filterLocations, pageGroups } from "@/lib/contact-directory";
import LocationRow from "./LocationRow";

const pagerButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center border border-outline-variant text-on-surface transition-colors hover:border-on-surface hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

const locationWord = (count) => (count === 1 ? "location" : "locations");

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M12.5 12.5 16 16" />
    </svg>
  );
}

function PagerArrow({ direction }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d={direction === "previous" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} />
    </svg>
  );
}

export default function ContactDirectory({ locations = [] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const directoryRef = useRef(null);
  const inputRef = useRef(null);

  const filtered = useMemo(
    () => filterLocations(locations, query),
    [locations, query]
  );
  const result = useMemo(() => pageGroups(filtered, page), [filtered, page]);
  const normalizedQuery = query.trim();
  const hasResults = filtered.length > 0;
  const showPager = result.pageCount > 1;

  const updateQuery = (value) => {
    setQuery(value);
    setPage(0);
  };

  const clearSearch = () => {
    updateQuery("");
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const goToPage = (next) => {
    if (next < 0 || next >= result.pageCount) return;
    setPage(next);
    requestAnimationFrame(() => {
      const directory = directoryRef.current;
      directory?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "start",
      });
      directory?.focus({ preventScroll: true });
    });
  };

  const status = !hasResults
    ? `No locations match ${normalizedQuery}.`
    : `${result.start + 1} to ${result.end} of ${filtered.length} ${locationWord(
        filtered.length
      )} shown. Page ${result.page + 1} of ${Math.max(result.pageCount, 1)}.`;

  return (
    <section
      ref={directoryRef}
      tabIndex={-1}
      aria-label="Location directory"
      className="scroll-mt-24 focus:outline-none lg:scroll-mt-28"
      data-contact-directory
    >
      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      <div role="search" className="border-b border-outline-variant pb-4">
        <div className="relative w-full sm:max-w-md">
          <label htmlFor="contact-search" className="sr-only">
            Search locations
          </label>
          <SearchIcon />
          <input
            ref={inputRef}
            id="contact-search"
            type="search"
            value={query}
            onChange={(event) => updateQuery(event.target.value)}
            placeholder="Search brand, city, or address"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
            aria-controls="contact-results"
            className="search-input h-11 w-full border border-outline-variant bg-surface pl-10 pr-10 font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
          />
          {query ? (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-on-surface-variant transition-colors hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          ) : null}
        </div>

        {normalizedQuery ? (
          <p className="mt-2 font-label text-label-caps-sm uppercase tracking-[0.14em] text-on-surface-variant">
            {filtered.length} of {locations.length} {locationWord(locations.length)}
          </p>
        ) : null}
      </div>

      <div id="contact-results">
        {!hasResults ? (
          <div className="mt-4 flex min-h-[220px] flex-col items-center justify-center border border-dashed border-outline-variant bg-surface-container-low px-6 py-12 text-center">
            <p className="text-body-md text-on-surface-variant">
              No locations match “{normalizedQuery}”.
            </p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-label-caps-sm uppercase tracking-widest text-on-surface underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              Clear search <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : (
          <>
            <div data-contact-results>
              {result.groups.map((group) => {
                const headingId = `city-${group.key.replace(/[^a-z0-9]+/g, "-")}`;
                const partial = group.locations.length !== group.total;

                return (
                  <section
                    key={group.key}
                    aria-labelledby={headingId}
                    data-city-group={group.key}
                  >
                    <h2
                      id={headingId}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pb-1 pt-6 font-label text-label-md uppercase tracking-[0.15em] text-on-surface-variant"
                    >
                      <span>{group.city}</span>
                      <span aria-hidden="true">
                        ({partial ? `${group.locations.length} of ${group.total}` : group.total})
                      </span>
                      <span className="sr-only">
                        ,{" "}
                        {partial
                          ? `${group.locations.length} of ${group.total} ${locationWord(group.total)}`
                          : `${group.total} ${locationWord(group.total)}`}
                      </span>
                    </h2>
                    <ul>
                      {group.locations.map((location) => (
                        <LocationRow key={location.id} location={location} />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>

            {showPager ? (
              <div
                className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-outline-variant pt-4"
                data-contact-pagination
              >
                <p className="font-label text-label-caps-sm uppercase tracking-[0.14em] text-on-surface-variant">
                  {result.start + 1}–{result.end} of {filtered.length}{" "}
                  {locationWord(filtered.length)}
                </p>

                <nav aria-label="Location pages" className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous locations"
                    onClick={() => goToPage(result.page - 1)}
                    disabled={result.page === 0}
                    className={pagerButton}
                  >
                    <PagerArrow direction="previous" />
                  </button>

                  <span className="min-w-[74px] text-center font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
                    Page {result.page + 1} / {result.pageCount}
                  </span>

                  <button
                    type="button"
                    aria-label="Next locations"
                    onClick={() => goToPage(result.page + 1)}
                    disabled={result.page >= result.pageCount - 1}
                    className={pagerButton}
                  >
                    <PagerArrow direction="next" />
                  </button>
                </nav>
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
