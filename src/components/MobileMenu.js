"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useBrandNav } from "./BrandsProvider.jsx";
import { mobileNav } from "@/lib/nav";

function Chevron({ direction = "right", className = "" }) {
  const path =
    direction === "left"
      ? "M8 3L4 6L8 9"
      : direction === "down"
        ? "M3 4.5L6 7.5L9 4.5"
        : "M4.5 3L7.5 6L4.5 9";

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d={path} />
    </svg>
  );
}

export default function MobileMenu({ isOpen, onClose }) {
  const { categories: brandCategories, seeAllLabel } = useBrandNav();
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);
  const brandsButtonRef = useRef(null);
  const subnavBackRef = useRef(null);
  const scrollRef = useRef(null);

  const [menuView, setMenuView] = useState("menu");
  const [brandView, setBrandView] = useState("categories");
  const [activeCat, setActiveCat] = useState(null);
  const [query, setQuery] = useState("");

  const activeCategory = brandCategories.find((cat) => cat.name === activeCat) || null;
  const showingBrandList = brandView === "brands" && Boolean(activeCategory);
  const normalizedQuery = query.trim().toLowerCase();

  const allBrands = useMemo(
    () =>
      brandCategories.flatMap((cat) =>
        (cat.brands || []).map((brand) => ({ ...brand, category: cat.name }))
      ),
    [brandCategories]
  );

  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return allBrands.filter((brand) =>
      [brand.label, brand.speciality, brand.category].some((value) =>
        String(value || "").toLowerCase().includes(normalizedQuery)
      )
    );
  }, [allBrands, normalizedQuery]);

  const resetViews = () => {
    setMenuView("menu");
    setBrandView("categories");
    setActiveCat(null);
    setQuery("");
  };

  const handleClose = () => {
    resetViews();
    onClose();
  };

  const backToMenu = () => {
    setMenuView("menu");
    setBrandView("categories");
    setActiveCat(null);
    setQuery("");
    window.setTimeout(() => brandsButtonRef.current?.focus(), 60);
  };

  const openBrands = () => {
    setMenuView("brands");
    setBrandView("categories");
    setActiveCat(null);
    setQuery("");
  };

  const openCategory = (category) => {
    setActiveCat(category.name);
    setBrandView("brands");
    setQuery("");
  };

  const backToCategories = () => {
    setBrandView("categories");
    setActiveCat(null);
  };

  const handleSubnavBack = () => {
    if (showingBrandList) backToCategories();
    else backToMenu();
  };

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      document.body.style.overflow = "hidden";
      window.setTimeout(() => closeButtonRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = "";
      previousFocusRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e) => {
      if (e.key !== "Escape") return;
      if (menuView === "brands") backToMenu();
      else handleClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, menuView, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const handleTab = (e) => {
      if (e.key !== "Tab") return;
      const focusable = document.querySelectorAll(
        ".mobile-menu-overlay a, .mobile-menu-overlay button, .mobile-menu-overlay input"
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || menuView !== "brands") return;
    const id = window.setTimeout(() => subnavBackRef.current?.focus(), 80);
    return () => window.clearTimeout(id);
  }, [isOpen, menuView, brandView, activeCat]);

  useEffect(() => {
    if (menuView !== "brands") return;
    scrollRef.current?.scrollTo({ top: 0 });
  }, [menuView, brandView, activeCat, query]);

  return (
    <div
      className={`mobile-menu-overlay ${isOpen ? "open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <button
        ref={closeButtonRef}
        type="button"
        onClick={handleClose}
        className="mobile-menu-close absolute right-4 z-20 p-3 text-white/60 hover:text-white transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
        aria-label="Close menu"
      >
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 6l12 12M6 18L18 6" />
        </svg>
      </button>

      {menuView === "menu" ? (
        <div className="mobile-menu-main menu-scroll w-full h-full flex flex-col overflow-y-auto overscroll-contain px-6">
          <nav className="my-auto w-full flex flex-col items-center gap-4">
            {mobileNav.slice(0, 1).map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={handleClose}
                className="text-white text-[13px] tracking-[0.22em] font-medium uppercase hover:text-terracotta transition-colors min-h-[44px] flex items-center"
              >
                {link.label}
              </Link>
            ))}

            <button
              ref={brandsButtonRef}
              type="button"
              onClick={openBrands}
              className="text-white text-[13px] tracking-[0.22em] font-medium uppercase hover:text-terracotta transition-colors min-h-[44px] flex items-center justify-center"
            >
              <span className="relative flex items-center">
                BRANDS
                <Chevron className="absolute left-full top-1/2 -translate-y-1/2 ml-1.5 w-3 h-3 text-white/60" />
              </span>
            </button>

            {mobileNav.slice(2).map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={handleClose}
                className="text-white text-[13px] tracking-[0.22em] font-medium uppercase hover:text-terracotta transition-colors min-h-[44px] flex items-center"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : (
        <div
          id="mobile-brands-view"
          className="mobile-menu-subview w-full h-full flex flex-col px-6"
        >
          <div className="shrink-0 w-full max-w-[420px] mx-auto">
            <div className="flex items-center justify-between">
              <button
                ref={subnavBackRef}
                type="button"
                onClick={handleSubnavBack}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center text-white/60 hover:text-white transition-colors"
                aria-label={showingBrandList ? "Back to categories" : "Back to menu"}
              >
                <Chevron direction="left" className="h-4 w-4" />
              </button>
              <span className="max-w-[240px] truncate text-center text-[12px] tracking-[0.25em] uppercase text-white/70">
                {showingBrandList ? activeCategory.name : "BRANDS"}
              </span>
              <span className="h-11 w-11" aria-hidden="true" />
            </div>

            {!showingBrandList && (
              <div className="relative mt-2">
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <circle cx="8.5" cy="8.5" r="5.5" />
                  <path d="M12.5 12.5L16 16" />
                </svg>
                <label htmlFor="mobile-brand-search" className="sr-only">
                  Search brands
                </label>
                <input
                  id="mobile-brand-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search brands"
                  autoComplete="off"
                  spellCheck="false"
                  className="min-h-[44px] w-full border-b border-white/15 bg-transparent py-2 pl-7 pr-12 text-left text-[12px] tracking-[0.12em] text-white placeholder:tracking-[0.12em] placeholder:text-white/60 focus:border-terracotta focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white/40 transition-colors hover:text-white"
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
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
                  {normalizedQuery
                    ? `${results.length} ${results.length === 1 ? "brand" : "brands"} found`
                    : ""}
                </p>
              </div>
            )}
          </div>

          <div
            ref={scrollRef}
            className="menu-scroll mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain w-full"
          >
            <div className="mx-auto w-full max-w-[420px] pb-4">
              {showingBrandList ? (
                <div className="border-t border-white/10">
                  {activeCategory.brands.map((brand) => (
                    <Link
                      key={brand.href}
                      href={brand.href}
                      onClick={handleClose}
                      style={{ "--brand": brand.color }}
                      className="group flex min-h-[56px] items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-left transition-colors hover:bg-(--brand) active:bg-(--brand)"
                    >
                      <span className="min-w-0">
                        <span className="block font-body text-body-lg font-medium text-white">
                          {brand.label}
                        </span>
                        {brand.speciality && (
                          <span className="mt-0.5 block text-[13px] text-white">
                            {brand.speciality}
                          </span>
                        )}
                      </span>
                      <Chevron className="h-3 w-3 shrink-0 text-white" />
                    </Link>
                  ))}
                </div>
              ) : normalizedQuery ? (
                results.length ? (
                  <div className="border-t border-white/10">
                    {results.map((brand) => (
                      <Link
                        key={`${brand.category}-${brand.href}`}
                        href={brand.href}
                        onClick={handleClose}
                        style={{ "--brand": brand.color }}
                      className="group flex min-h-[56px] items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-left transition-colors hover:bg-(--brand) active:bg-(--brand)"
                      >
                        <span className="min-w-0">
                          <span className="block font-body text-body-lg font-medium text-white">
                            {brand.label}
                          </span>
                          <span className="mt-0.5 block text-[13px] text-white">
                            {brand.speciality}
                          </span>
                        </span>
                        <span className="shrink-0 text-[13px] text-white">
                          {brand.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="py-10 text-center text-[12px] uppercase tracking-[0.2em] text-white/50">
                    No brands found
                  </p>
                )
              ) : brandCategories.length ? (
                <div className="border-t border-white/10">
                  {brandCategories.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => openCategory(cat)}
                      style={cat.brands.length === 1 ? { "--brand": cat.brands[0].color } : undefined}
                      className="group flex min-h-[56px] w-full items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-left transition-colors hover:bg-(--brand,transparent) active:bg-(--brand,transparent)"
                    >
                      <span className="min-w-0 text-body-md text-white">
                        {cat.name}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        {cat.brands.length > 1 && (
                          <span className="text-[13px] text-white">
                            {cat.brands.length}
                          </span>
                        )}
                        <Chevron className="h-3 w-3 text-white" />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="py-10 text-center text-[12px] uppercase tracking-[0.2em] text-white/50">
                  No brands yet
                </p>
              )}

              {seeAllLabel && (
                <Link
                  href="/brands"
                  onClick={handleClose}
                  className="mt-5 flex min-h-[44px] items-center justify-center text-center text-[11px] uppercase tracking-[0.25em] text-white/55 transition-colors hover:text-terracotta"
                >
                  {seeAllLabel}
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
