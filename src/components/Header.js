"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import MobileMenu from "./MobileMenu";
import { useBrandNav } from "./BrandsProvider.jsx";
import { nav } from "@/lib/nav";

function ArrowRight({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M4.5 3L7.5 6L4.5 9" />
    </svg>
  );
}

function SearchIcon({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle cx="8.5" cy="8.5" r="5.5" />
      <path d="M12.5 12.5L16 16" />
    </svg>
  );
}

export default function Header() {
  const { categories: brandCategories, seeAllLabel, emptyLabel } = useBrandNav();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(null);
  const [brandQuery, setBrandQuery] = useState("");
  const brandsRef = useRef(null);
  const brandsLinkRef = useRef(null);
  const closeTimerRef = useRef(null);
  const suppressFocusOpenRef = useRef(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setBrandsOpen(false);
    setBrandQuery("");
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!brandsOpen) return;
    const handleEscape = (e) => {
      if (e.key !== "Escape") return;
      suppressFocusOpenRef.current = true;
      setBrandsOpen(false);
      setBrandQuery("");
      brandsLinkRef.current?.focus();
      window.setTimeout(() => {
        suppressFocusOpenRef.current = false;
      }, 0);
    };
    const handleClickOutside = (e) => {
      if (brandsRef.current && !brandsRef.current.contains(e.target)) {
        setBrandsOpen(false);
        setBrandQuery("");
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [brandsOpen]);

  const isHomeTop = isHome && !scrolled;

  const activeBrands = useMemo(
    () => brandCategories.find((c) => c.name === activeCat)?.brands ?? [],
    [brandCategories, activeCat]
  );

  const allBrands = useMemo(
    () =>
      brandCategories.flatMap((cat) =>
        (cat.brands ?? []).map((brand) => ({ ...brand, category: cat.name }))
      ),
    [brandCategories]
  );

  const normalizedQuery = brandQuery.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return allBrands.filter((brand) =>
      [brand.label, brand.speciality, brand.category].some((value) =>
        String(value || "").toLowerCase().includes(normalizedQuery)
      )
    );
  }, [allBrands, normalizedQuery]);

  const brandsAreFlat =
    brandCategories.length > 0 &&
    brandCategories.every((cat) => (cat.brands?.length ?? 0) === 1);
  const hasBrands = brandCategories.length > 0;

  const cancelClose = () => {
    if (!closeTimerRef.current) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      if (brandsRef.current?.contains(document.activeElement)) return;
      if (brandsRef.current?.matches(":hover")) return;
      closeBrands();
    }, 180);
  };

  const openBrands = () => {
    cancelClose();
    setBrandsOpen(true);
    setActiveCat((current) =>
      brandCategories.some((category) => category.name === current)
        ? current
        : brandCategories[0]?.name ?? null
    );
  };

  const closeBrands = () => {
    cancelClose();
    setBrandsOpen(false);
    setBrandQuery("");
  };

  const handleBrandsBlur = (event) => {
    if (brandsRef.current?.contains(event.relatedTarget)) return;
    window.setTimeout(() => {
      if (!brandsRef.current?.contains(document.activeElement)) closeBrands();
    }, 0);
  };

  const handleBrandsFocus = () => {
    if (suppressFocusOpenRef.current) return;
    openBrands();
  };

  const handleBrandsKeyDown = (event) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    openBrands();
    window.setTimeout(() => document.getElementById("desktop-brand-search")?.focus(), 0);
  };

  const panelWidth = brandsAreFlat
    ? "min(760px, calc(100vw - 2rem))"
    : "min(680px, calc(100vw - 2rem))";

  return (
    <header
      className={`fixed top-0 left-0 w-full z-[9999] transition-colors duration-300 ${
        isHomeTop
          ? "bg-transparent"
          : "bg-primary/95 border-b border-white/10"
      }`}
    >
      <div className="relative w-full grid grid-cols-[1fr_auto_1fr] items-center gap-4 h-16 lg:h-20 px-6 lg:px-10">
        <Link href="/" className="col-start-1 justify-self-start flex-shrink-0 flex items-center h-full overflow-hidden">
          <img src="/ASSETS-SAMSARA/logo/samsara-white-480.webp" alt="Samsara" className="h-8 lg:h-10 w-auto object-contain" />
        </Link>

        <nav className="col-start-2 hidden lg:pointer-fine:flex items-center gap-6 lg:gap-8 justify-self-center">
          <Link
            href={nav.home.href}
            className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white"
          >
            {nav.home.label}
          </Link>

          <div
            ref={brandsRef}
            className="relative flex"
            onMouseEnter={openBrands}
            onMouseLeave={scheduleClose}
            onBlur={handleBrandsBlur}
          >
            <Link
              ref={brandsLinkRef}
              href="/brands"
              onClick={closeBrands}
              onFocus={handleBrandsFocus}
              onKeyDown={handleBrandsKeyDown}
              aria-haspopup="true"
              aria-expanded={brandsOpen}
              aria-controls="desktop-brands-panel"
              className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white cursor-pointer"
            >
              BRANDS
            </Link>

            {brandsOpen && (
              <div
                className="fixed top-16 left-1/2 -translate-x-1/2 pt-2 z-[100] max-w-[calc(100vw-2rem)] lg:top-20"
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
              >
                <div
                  id="desktop-brands-panel"
                  role="region"
                  aria-label="Brands menu"
                  className="flex max-h-[calc(100dvh-7rem)] flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface shadow-lg"
                  style={{
                    width: panelWidth,
                    ...(brandsAreFlat ? { maxHeight: "min(70vh, 420px)" } : {}),
                  }}
                >
                  <div className="relative shrink-0 border-b border-outline-variant px-3.5 py-2.5" role="search">
                    <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-on-surface-variant/60" />
                    <label htmlFor="desktop-brand-search" className="sr-only">
                      Search brands
                    </label>
                    <input
                      id="desktop-brand-search"
                      type="search"
                      value={brandQuery}
                      onChange={(event) => setBrandQuery(event.target.value)}
                      placeholder="Search brands"
                      autoComplete="off"
                      spellCheck="false"
                      className="desktop-brand-search w-full bg-transparent py-1 pl-6 pr-10 font-body text-[11px] text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none"
                    />
                    {brandQuery && (
                      <button
                        type="button"
                        onClick={() => setBrandQuery("")}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-on-surface-variant/60 transition-colors hover:text-on-surface"
                      >
                        <svg
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        >
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    )}
                    <p className="sr-only" aria-live="polite">
                      {normalizedQuery ? `${searchResults.length} brands found` : ""}
                    </p>
                  </div>

                  {!hasBrands ? (
                    <p className="px-5 py-6 font-label text-label-sm uppercase tracking-[0.14em] text-on-surface-variant/70">
                      {emptyLabel || "No brands yet"}
                    </p>
                  ) : normalizedQuery ? (
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                      {searchResults.length ? (
                        searchResults.map((brand) => (
                          <Link
                            key={`${brand.category}-${brand.href}`}
                            href={brand.href}
                            onClick={closeBrands}
                            className="group flex items-center justify-between gap-3 border-b border-outline-variant/50 px-3.5 py-2.5 last:border-b-0 transition-colors hover:bg-surface-container-low"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[9px] uppercase tracking-[0.12em] text-on-surface-variant/70">
                                {brand.category}
                              </span>
                              <span className="mt-0.5 flex min-w-0 items-baseline gap-2">
                                <span className="truncate font-label text-[11px] font-bold uppercase tracking-[0.12em] text-on-surface">
                                  {brand.label}
                                </span>
                                <span className="truncate font-body text-[10px] italic text-on-surface-variant">
                                  {brand.speciality}
                                </span>
                              </span>
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-on-surface-variant/50 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        ))
                      ) : (
                        <p className="px-5 py-8 text-center font-label text-label-sm uppercase tracking-[0.14em] text-on-surface-variant/70">
                          No brands found
                        </p>
                      )}
                    </div>
                  ) : brandsAreFlat ? (
                    <div className="grid min-h-0 flex-1 grid-cols-2 content-start overflow-y-auto overscroll-contain">
                      {brandCategories.map((cat, index) => {
                        const brand = cat.brands[0];
                        const spansTwo =
                          brandCategories.length % 2 === 1 &&
                          index === brandCategories.length - 1;
                        return (
                          <Link
                            key={`${cat.name}-${brand.href}`}
                            href={brand.href}
                            onClick={closeBrands}
                            className={`group flex items-center justify-between gap-3 border-b border-outline-variant/50 px-3.5 py-2.5 odd:border-r last:border-r-0 transition-colors hover:bg-surface-container-low ${
                              spansTwo ? "col-span-2" : ""
                            }`}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-[9px] uppercase tracking-[0.12em] text-on-surface-variant/70">
                                {cat.name}
                              </span>
                              <span className="mt-0.5 flex min-w-0 items-baseline gap-2">
                                <span className="truncate font-label text-[11px] font-bold uppercase tracking-[0.12em] text-on-surface">
                                  {brand.label}
                                </span>
                                <span className="truncate font-body text-[10px] italic text-on-surface-variant">
                                  {brand.speciality}
                                </span>
                              </span>
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-on-surface-variant/50 transition-transform group-hover:translate-x-0.5" />
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex min-h-0 flex-1">
                      <div className="min-w-[240px] overflow-y-auto overscroll-contain border-r border-outline-variant p-2">
                        {brandCategories.map((cat, i) => (
                          <button
                            key={cat.name}
                            type="button"
                            onMouseEnter={() => setActiveCat(cat.name)}
                            onFocus={() => setActiveCat(cat.name)}
                            className={`relative block w-full text-left px-5 py-4 font-label text-label-sm tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                              activeCat === cat.name
                                ? "bg-surface-container-low text-on-surface font-bold"
                                : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low/50 font-normal"
                            }`}
                          >
                            {cat.name}
                            {i < brandCategories.length - 1 && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-0 left-5 right-5 h-px bg-outline-variant/50"
                              />
                            )}
                          </button>
                        ))}
                      </div>
                      <div className="flex min-h-0 min-w-[360px] flex-1 flex-col">
                        <div className="relative flex shrink-0 items-baseline gap-2 px-5 py-4">
                          <span className="font-label text-label-sm tracking-[0.14em] uppercase text-on-surface">
                            Brands
                          </span>
                          <span className="font-label text-label-sm tracking-[0.14em] text-on-surface-variant/70">
                            ({activeBrands.length})
                          </span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-0 left-5 right-5 h-px bg-outline-variant"
                          />
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                          {activeBrands.length ? (
                            activeBrands.map((brand, i) => (
                              <Link
                                key={brand.href}
                                href={brand.href}
                                onClick={closeBrands}
                                className="relative flex items-center gap-4 px-5 py-3 hover:bg-surface-container-low transition-colors"
                              >
                                <span className="min-w-0">
                                  <span className="block font-label text-label-sm font-bold tracking-[0.14em] uppercase text-on-surface">
                                    {brand.label}
                                  </span>
                                  <span className="block font-body text-body-sm font-normal italic text-on-surface-variant mt-1">
                                    {brand.speciality}
                                  </span>
                                </span>
                                {i < activeBrands.length - 1 && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute bottom-0 left-5 right-5 h-px bg-outline-variant/50"
                                  />
                                )}
                              </Link>
                            ))
                          ) : emptyLabel ? (
                            <p className="px-5 py-4 font-label text-label-sm tracking-[0.14em] uppercase text-on-surface-variant/70">
                              {emptyLabel}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  )}

                  {seeAllLabel && (
                    <div className="shrink-0 border-t border-outline-variant">
                      <Link
                        href="/brands"
                        onClick={closeBrands}
                        className="block px-4 py-2.5 font-label text-[10px] tracking-[0.14em] uppercase text-on-surface hover:text-terracotta transition-colors"
                      >
                        {seeAllLabel}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <Link
            href={nav.events.href}
            className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white"
          >
            {nav.events.label}
          </Link>

          <Link
            href={nav.career.href}
            className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white"
          >
            {nav.career.label}
          </Link>

          <Link
            href={nav.about.href}
            className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white"
          >
            {nav.about.label}
          </Link>
        </nav>

        <div className="col-start-3 flex items-center gap-4 justify-self-end">
          <Link
            href="/contact"
            className="hidden sm:inline-block font-label text-body-sm tracking-[0.12em] px-6 py-2.5 border border-white/40 text-white transition-colors duration-200 hover:bg-white hover:text-primary"
          >
            CONTACT NOW
          </Link>

          <button
            onClick={() => setMenuOpen(true)}
            className="lg:pointer-fine:hidden flex items-center justify-center w-11 h-11 font-label text-label-uppercase transition-colors duration-200 text-white/70 hover:text-white"
            aria-label="Open menu"
            aria-expanded={menuOpen}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
