import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import { sizedUrl } from "@/sanity/lib/image";

/**
 * Cards per row, so no brand is ever left alone at the end: rows of two come
 * first, the rest are rows of three. Five brands become 2 + 3, seven 2 + 2 + 3.
 */
function cardsInWideRows(count) {
  if (count % 3 === 1) return count === 1 ? 1 : 4;
  return count % 3 === 2 ? 2 : 0;
}

/** `motion`: "logos" on Brands (logos appear one by one), "rise" on Events (cards rise on scroll). */
export default function BrandGrid({ brands, motion }) {
  const rise = motion === "rise";
  const Item = rise ? ScrollReveal : "li";
  const wide = cardsInWideRows(brands.length);

  return (
    <ul className="grid gap-x-6 gap-y-6 md:grid-cols-6">
      {brands.map((brand, i) => {
        const isWide = i < wide;
        const src = brand.image ? sizedUrl(brand.image, 1100) : brand.fallback;
        const span = brands.length === 1 ? "md:col-span-6" : isWide ? "md:col-span-3" : "md:col-span-2";
        return (
          <Item key={brand.slug} className={span} {...(rise ? { as: "li", delay: (i % 3) * 90 } : null)}>
            <Link
              href={brand.href}
              className="group flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-4"
            >
              <div
                style={{ backgroundColor: brand.color }}
                className={`relative aspect-[16/10] overflow-hidden ${isWide ? "md:aspect-[16/9]" : "md:aspect-[4/3]"}`}
              >
                {src ? (
                  <img
                    src={src}
                    alt=""
                    loading={i < 2 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : null}
                <div className="absolute inset-0 flex items-center justify-center bg-black/35 px-6">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt=""
                      style={{ "--i": i }}
                      className={`max-h-[40%] w-[60%] max-w-[280px] object-contain brightness-0 invert ${motion === "logos" ? "logo-in" : ""}`}
                    />
                  ) : null}
                </div>
              </div>
              <div
                style={{ "--brand": brand.color }}
                className="flex-1 bg-surface-container px-5 py-4 text-on-surface transition-colors duration-300 group-hover:bg-(--brand) group-hover:text-white group-focus-visible:bg-(--brand) group-focus-visible:text-white motion-reduce:transition-none"
              >
                <div className="flex flex-col gap-y-1 sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-6">
                  <h2 className="font-display text-headline-sm uppercase leading-tight">
                    {brand.name}
                  </h2>
                  {brand.tagline ? <p className="font-body text-body-md">{brand.tagline}</p> : null}
                </div>
                {brand.disciplines ? (
                  <p className="mt-1 font-body text-body-sm">{brand.disciplines}</p>
                ) : null}
              </div>
            </Link>
          </Item>
        );
      })}
    </ul>
  );
}
