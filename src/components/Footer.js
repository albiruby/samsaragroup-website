"use client";

import Link from "next/link";
import BrandMarquee from "./BrandMarquee";
import { useBrandNav } from "./BrandsProvider.jsx";
import { footerNav, footerSocial } from "@/lib/nav";

const navLinkClass =
  "inline-flex min-h-[44px] items-center font-body text-body-md text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

const legalLinkClass =
  "inline-flex min-h-[44px] items-center font-label text-label-sm tracking-wide text-on-surface-variant transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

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

export default function Footer() {
  const { all: allBrands } = useBrandNav();
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-surface-container-low border-t border-outline-variant">
      <div className="mx-auto w-full max-w-[1520px] px-6 lg:px-10">
        <div className="flex flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between md:gap-8 md:py-4">
          <p className="font-display text-[22px] md:text-[26px] uppercase leading-none tracking-tight text-on-surface">
            Places. Experiences. Stories.
          </p>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center gap-x-5 sm:gap-x-7">
              {footerNav.explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={navLinkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className="w-full py-4 border-y border-outline-variant">
        <div className="logo-marquee-fade overflow-hidden">
          <BrandMarquee brands={allBrands} data-cursor="DRAG" />
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1520px] px-6 lg:px-10">
        <div className="flex flex-col gap-0 py-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
          <p className="font-label text-label-sm text-on-surface-variant tracking-wide">
            &copy; {year} Samsara Group — Nusantara Archipelago
          </p>

          <div className="flex items-center gap-x-4">
            {footerSocial.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={legalLinkClass}
              >
                {item.label}
              </a>
            ))}

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-11 w-11 items-center justify-center text-on-surface-variant transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              <ArrowUp />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
