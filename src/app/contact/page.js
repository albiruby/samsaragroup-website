import Link from "next/link";
import { openGraphFor } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import BrandHours from "@/components/BrandHours";
import { getContactWorlds } from "@/sanity/lib/queries";
import {
  contactFallbackLocations,
  locationsFromWorlds,
  mapsHref,
  waHref,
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

function LocationBlock({ location }) {
  const whatsapp = waHref(location);
  const maps = mapsHref(location);

  return (
    <div className="mt-3">
      {location.address ? (
        <p className="text-body-sm leading-relaxed text-on-surface-variant">
          {location.address}
        </p>
      ) : null}

      {whatsapp ? (
        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor="VIEW"
          className="mt-4 inline-flex min-h-[44px] items-center gap-3 text-body-md font-medium text-primary underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
        >
          {location.whatsappDisplay}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M1 7h12M8 2l5 5-5 5" />
          </svg>
        </a>
      ) : null}

      <BrandHours hours={location.hours} className="mt-3" />

      {maps ? (
        <a
          href={maps}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-[44px] items-center text-label-caps-sm uppercase tracking-widest text-on-surface underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
        >
          Open in Maps ↗
        </a>
      ) : null}
    </div>
  );
}

function BrandCard({ location }) {
  return (
    <article className="flex w-full max-w-[460px] flex-col border border-outline-variant bg-surface-container-low p-6 md:w-[calc(50%-0.75rem)] xl:w-[calc(33.333%-1rem)]">
      <span className="font-label text-body-sm uppercase tracking-[0.15em] text-on-surface-variant">
        {location.city || location.label || "Location"}
      </span>
      <h2 className="mt-2 font-display text-title-lg uppercase text-on-surface">
        {location.brand}
      </h2>

      <LocationBlock location={location} />

      <div className="mt-auto flex justify-end pt-6">
        <Link
          href={location.brandHref}
          className="inline-flex min-h-[44px] items-center gap-2 text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
        >
          View Brand
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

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

      <section className="bg-surface pt-28 pb-16 max-w-[1520px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <h1 className="text-display-md-mobile md:text-display-md font-display uppercase leading-[0.95] text-on-surface">
            CONTACT
          </h1>
        </ScrollReveal>
      </section>

      <section className="bg-surface max-w-[1520px] mx-auto px-6 lg:px-10 pb-28">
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
          <div className="flex flex-wrap gap-6">
            {locations.map((location) => (
              <BrandCard key={location.id} location={location} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
