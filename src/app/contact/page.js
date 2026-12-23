import Link from "next/link";
import { openGraphFor } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTitle from "@/components/PageTitle";
import ContactDirectory from "@/components/contact/ContactDirectory";
import { getContactWorlds } from "@/sanity/lib/queries";
import {
  contactFallbackLocations,
  locationsFromWorlds,
} from "@/lib/locations";

export const metadata = {
  title: "Contact — Samsara Group",
  description:
    "Address, WhatsApp, and maps for every Samsara Group location.",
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

      <section className="mx-auto w-full max-w-[1920px] px-6 lg:px-10 bg-surface pb-12 pt-28 lg:pb-16 lg:pt-32">
        <PageTitle className="mb-6">Contact</PageTitle>
        {locations.length === 0 ? (
          <div className="border-t border-outline-variant py-10">
            <p className="text-body-lg text-on-surface">No brand locations are published yet.</p>
            <Link
              href="/brands"
              className="mt-6 inline-flex min-h-[48px] items-center border border-on-surface px-7 text-body-md text-on-surface transition-colors hover:bg-on-surface hover:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
            >
              Explore our brands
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
