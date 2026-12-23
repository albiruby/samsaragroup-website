"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import BrandsPanel from "./BrandsPanel.jsx";
import MobileMenu from "./MobileMenu";
import { useBrandNav } from "./BrandsProvider.jsx";
import { nav } from "@/lib/nav";

export default function Header() {
  const { categories: brandCategories, seeAllLabel, emptyLabel } = useBrandNav();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brandsOpen, setBrandsOpen] = useState(false);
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
      brandsLinkRef.current?.focus();
      window.setTimeout(() => {
        suppressFocusOpenRef.current = false;
      }, 0);
    };
    const handleClickOutside = (e) => {
      if (brandsRef.current && !brandsRef.current.contains(e.target)) {
        setBrandsOpen(false);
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
  };

  const closeBrands = () => {
    cancelClose();
    setBrandsOpen(false);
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

  return (
    <header
      className={`fixed top-0 left-0 w-full z-[9999] transition-colors duration-300 ${
        isHomeTop
          ? "bg-transparent"
          : "bg-primary border-b border-white/10"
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
              aria-expanded={brandsOpen}
              aria-controls="desktop-brands-panel"
              className="nav-link font-label text-sm lg:text-lg tracking-[0.15em] transition-colors duration-200 text-white/70 hover:text-white cursor-pointer"
            >
              BRANDS
            </Link>

            {brandsOpen && (
              <div
                className="fixed top-16 left-1/2 -translate-x-1/2 pt-3 z-[100] max-w-[calc(100vw-2rem)] lg:top-20"
                onMouseEnter={cancelClose}
                onMouseLeave={scheduleClose}
              >
                <BrandsPanel
                  categories={brandCategories}
                  seeAllLabel={seeAllLabel}
                  emptyLabel={emptyLabel}
                  pathname={pathname}
                  onNavigate={closeBrands}
                />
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
