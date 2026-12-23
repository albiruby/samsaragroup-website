"use client";

import Link from "next/link";
import { useBrandNav } from "./BrandsProvider.jsx";
import { footerNav, footerSocial } from "@/lib/nav";

/** A longer list would push the rest of the footer away; /brands has them all. */
const MAX_BRANDS = 6;

const focusClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-warm-sand focus-visible:outline-offset-2";

const linkClass = `inline-flex min-h-[44px] items-center font-body text-body-md text-white/75 transition-colors hover:text-white ${focusClass}`;

function ArrowUp() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
    </svg>
  );
}

function scrollToTop() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

/** Every public brand once; the header category stands in for a missing tagline. */
function listBrands(categories) {
  const seen = new Set();
  return categories
    .flatMap((category) =>
      (category.brands ?? []).map((brand) => ({ ...brand, category: category.name }))
    )
    .filter((brand) => !seen.has(brand.slug) && seen.add(brand.slug));
}

export default function Footer() {
  const { categories } = useBrandNav();
  const brands = listBrands(categories);
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-charcoal text-white">
      <div className="mx-auto grid w-full max-w-[1920px] gap-8 px-6 py-10 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:py-12">
        <p className="font-display text-[32px] leading-[1.15] tracking-[-0.01em] lg:text-headline-lg">
          <span className="block">Places.</span>
          <span className="block">Experiences.</span>
          <span className="block">Stories.</span>
        </p>

        {brands.length ? (
          <nav aria-label="Brands">
            <ul className="border-t border-white/20">
              {brands.slice(0, MAX_BRANDS).map((brand) => (
                <li key={brand.slug} className="border-b border-white/20">
                  <Link
                    href={brand.href}
                    className={`group flex min-h-[44px] items-center justify-between gap-6 py-1.5 ${focusClass}`}
                  >
                    <span className="font-body text-body-lg font-medium">{brand.label}</span>
                    <span className="text-right font-body text-body-sm text-white/65 transition-colors group-hover:text-white">
                      {brand.tagline || brand.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {brands.length > MAX_BRANDS ? (
              <Link href="/brands" className={`${linkClass} mt-2`}>
                See all {brands.length} brands
              </Link>
            ) : null}
          </nav>
        ) : null}
      </div>

      <div className="mx-auto w-full max-w-[1920px] px-6 lg:px-10"><div className="flex flex-col gap-1 border-t border-white/20 py-3 md:flex-row md:items-center md:justify-between md:gap-8">
        <nav aria-label="Footer">
          <ul className="flex flex-wrap items-center gap-x-6 lg:gap-x-8">
            {footerNav.explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            {footerSocial.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-between gap-4">
          <p className="font-body text-body-sm text-white/65">&copy; {year} Samsara Group</p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className={`inline-flex h-11 w-11 items-center justify-center text-white/75 transition-colors hover:text-white ${focusClass}`}
          >
            <ArrowUp />
          </button>
        </div>
      </div></div>
    </footer>
  );
}
