import Link from "next/link";
import { openGraphFor } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import ContactDirectory from "@/components/contact/ContactDirectory";
import { getContactWorlds } from "@/sanity/lib/queries";
import {
  contactFallbackLocations,
  locationsFromWorlds,
} from "@/lib/locations";

export const metadata = {
  title: "Contact — Samsara Group",
  description:
    "Address, WhatsApp, opening hours, and maps for every Samsara Group location.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: openGraphFor({ path: "/contact" }),
};

export default async function ContactPage() {
  const worlds = await getContactWorlds();
  /*
   * A failed fetch may use the seeded three locations; a successful fetch with
   * no locations must stay empty. That distinction stops a removed location from
   * coming back just because the CMS was intentionally emptied.
   */
  const locations =
    worlds === null ? contactFallbackLocations() : locationsFromWorlds(worlds);

  return (
    <>
      <Header />

      <section className="bg-surface pt-28 pb-10 max-w-[1520px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <h1 className="text-display-md-mobile md:text-display-md font-display uppercase leading-[0.95] text-on-surface">
              CONTACT
            </h1>
            {locations.length ? (
              <p className="font-label text-label-caps-sm uppercase tracking-[0.15em] text-on-surface-variant">
                {locations.length} {locations.length === 1 ? "Location" : "Locations"}
              </p>
            ) : null}
          </div>
        </ScrollReveal>
      </section>

      <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-16">
        {locations.length === 0 ? (
          <div className="flex min-h-[220px] flex-col items-center justify-center border border-dashed border-outline-variant bg-surface-container-low px-6 py-12 text-center">
            <p className="text-body-md text-on-surface-variant">
              No brand locations are published yet.
            </p>
            <Link
              href="/brands"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-label-caps-sm uppercase tracking-widest text-on-surface underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              Explore our brands <span aria-hidden="true">→</span>
            </Link>
          </div>
        ) : (
          <ContactDirectory locations={locations} />
        )}
      </section>

      <Footer />
    </>
  );
}
