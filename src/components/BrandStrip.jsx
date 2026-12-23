import Link from "next/link";

/**
 * The home brands on phones and tablets: photo cards in a row that swipes sideways.
 * The next card always shows at the edge, so it is clear there is more, and the
 * section keeps the same height however many brands are added.
 */
export default function BrandStrip({ brands, total }) {
  if (!brands.length) return null;

  return (
    <div className="pointer-desktop:hidden">
      <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 [scrollbar-width:none] lg:-mx-10 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden">
        {brands.map((brand) => (
          <li key={brand.href} className="w-[74%] max-w-[320px] shrink-0 snap-start">
            <Link
              href={brand.href}
              className="block active:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-terracotta"
            >
              <span
                style={{ backgroundColor: brand.color }}
                className="relative block aspect-[4/5] overflow-hidden"
              >
                {brand.card ? (
                  <img src={brand.card} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : null}
                <span className="absolute inset-0 flex items-center justify-center bg-black/35 px-8">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt=""
                      loading="lazy"
                      className="max-h-[30%] w-[70%] object-contain brightness-0 invert"
                    />
                  ) : null}
                </span>
              </span>
              <h3 className="mt-3 truncate font-display text-title-lg uppercase text-on-surface">
                {brand.name}
              </h3>
              <p className="truncate font-body text-body-md text-on-surface-variant">{brand.tagline}</p>
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/brands"
        className="mt-6 inline-flex min-h-[48px] items-center border border-on-surface px-6 font-body text-body-md text-on-surface transition-colors active:bg-on-surface active:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
      >
        See all {total} brands
      </Link>
    </div>
  );
}
