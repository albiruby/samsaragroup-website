"use client";

import Link from "next/link";
import BrandMarquee from "./BrandMarquee";
import { useBrandNav } from "./BrandsProvider.jsx";
import { footerNav } from "@/lib/nav";

const linkClass =
  "inline-flex min-h-[44px] items-center font-body text-body-lg text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

const brandLinkClass =
  "inline-flex min-h-[44px] items-center font-body text-body-md text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

const labelClass =
  "font-label text-label-md uppercase tracking-[0.14em] text-secondary lg:w-28 lg:shrink-0";

const dotClass = "hidden sm:inline px-2 text-on-surface-variant select-none";

export default function Footer() {
  const { all: allBrands } = useBrandNav();

  return (
    <footer className="w-full bg-surface-container-low border-t border-outline-variant">
      <div className="mx-auto w-full max-w-[1520px] px-6 lg:px-10 pt-16 pb-12 border-b border-outline-variant">
        <h2 className="font-display text-headline-lg lg:text-display-lg text-on-surface tracking-tight uppercase">
          PLACES. EXPERIENCES. STORIES.
        </h2>
      </div>

      <div className="mx-auto w-full max-w-[1520px] px-6 lg:px-10 py-10 lg:py-12 border-b border-outline-variant">
        <nav aria-label="Footer" className="flex flex-col gap-1">
          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-6">
            <span id="footer-explore-label" className={labelClass}>
              Explore
            </span>
            <ul aria-labelledby="footer-explore-label" className="flex flex-wrap items-center gap-x-3 sm:gap-x-0">
              {footerNav.explore.map((item, index) => (
                <li key={item.href} className="flex items-center">
                  {index > 0 ? (
                    <span className={dotClass} aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-end lg:gap-6">
            <span id="footer-brands-label" className={labelClass}>
              Brands
            </span>
            <ul aria-labelledby="footer-brands-label" className="flex flex-wrap items-center gap-x-3 sm:gap-x-0">
              {allBrands.map((brand, index) => (
                <li key={brand.href} className="flex items-center">
                  {index > 0 ? (
                    <span className={dotClass} aria-hidden="true">
                      ·
                    </span>
                  ) : null}
                  <Link href={brand.href} className={brandLinkClass}>
                    {brand.label}
                  </Link>
                </li>
              ))}
              <li className="flex items-center">
                <span className={dotClass} aria-hidden="true">
                  ·
                </span>
                <Link href="/brands" className={brandLinkClass}>
                  All brands →
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>

      <div className="w-full overflow-hidden py-7 border-b border-outline-variant">
        <BrandMarquee brands={allBrands} data-cursor="DRAG" />
      </div>

      <div className="mx-auto w-full max-w-[1520px] px-6 lg:px-10 py-6">
        <p className="font-label text-label-sm text-on-surface-variant tracking-wide">
          &copy; {new Date().getFullYear()} SAMSARA GROUP. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}
