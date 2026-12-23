import { openGraphFor, ogImages, siteUrl } from "@/lib/site";
import { headers } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTitle from "@/components/PageTitle";
import BrandGrid from "@/components/BrandGrid";
import { getBrandCards } from "@/sanity/lib/brands";
import { jsonLdHtml } from "@/lib/jsonld";

export const metadata = {
  title: "Brands — Samsara Group",
  description: "Explore every brand of Samsara Group, from dining and stays to wellness and coffee.",
  alternates: {
    canonical: "/brands",
  },
openGraph: openGraphFor({ path: "/brands" }),
};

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

      <section id="brands" className="mx-auto w-full max-w-[1920px] px-6 lg:px-10 scroll-mt-24 bg-surface pb-12 pt-28 lg:pb-16 lg:pt-32">
        <PageTitle className="mb-6 lg:mb-8">Brands</PageTitle>
        {brands.length === 0 ? (
          <p className="text-body-md text-on-surface-variant">No brands available.</p>
        ) : (
          <BrandGrid brands={brands} motion="logos" />
        )}
      </section>

      <Footer />
    </>
  );
}
