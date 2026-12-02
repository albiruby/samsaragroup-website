import { openGraphFor, ogImages, siteUrl } from "@/lib/site";
import { headers } from "next/headers";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import TextClipReveal from "@/components/TextClipReveal";
import { sizedUrl } from "@/sanity/lib/image";
import { getBrandCards } from "@/sanity/lib/brands";
import { jsonLdHtml } from "@/lib/jsonld";

export const metadata = {
  title: "Brands — Samsara Group",
  description: "Explore the brands of Samsara Group — Samsara, Svarga, Acasa, Outpace, and Grove.",
  alternates: {
    canonical: "/brands",
  },
openGraph: openGraphFor({ path: "/brands" }),
};

/**
 * Card art falls back to `brands.ts` only when the brand has no CMS logo; the
 * overlay applies `brightness-0 invert`, so any uploaded mark becomes a white
 * silhouette.
 */
export default async function BrandsPage() {
  const brands = await getBrandCards();
  const nonce = (await headers()).get("x-nonce");

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Brands — Samsara Group",
url: siteUrl("/brands"),
            images: ogImages(),
            mainEntity: {
              "@type": "ItemList",
              itemListElement: brands.map((b, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: { "@type": "Brand", name: b.name, url: siteUrl(`${b.href}`) },
              })),
            },
          }),
        }}
      />
      <Header />

      <section id="brands" className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pt-28 pb-16 lg:pt-36 lg:pb-24 scroll-mt-24">
        <ScrollReveal>
          <TextClipReveal>
            <h1 className="text-display-md-mobile md:text-display-md font-display uppercase leading-[0.95] text-on-surface mb-12">BRANDS</h1>
          </TextClipReveal>
        </ScrollReveal>
        {brands.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">
            No brands available.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {brands.map((brand) => (
              <Link key={brand.name} href={brand.href} className="group block border border-outline-variant overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative aspect-[4/5] overflow-hidden">
                  {brand.image ? (
                    <img src={sizedUrl(brand.image, 600)} alt={brand.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : brand.fallback ? (
                    <img src={brand.fallback} alt={brand.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div aria-hidden="true" className="h-full w-full bg-primary" />
                  )}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center px-6">
                    {brand.logo ? (
                      <img src={brand.logo} alt={brand.name} className="w-[75%] max-w-[280px] max-h-[45%] object-contain brightness-0 invert" />
                    ) : (
                      <p className="font-display text-headline-md lg:text-headline-lg uppercase text-white tracking-wide">{brand.name}</p>
                    )}
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="font-display text-title-lg uppercase text-on-surface mb-1">{brand.name}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant italic">{brand.tagline}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
