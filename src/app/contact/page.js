import Link from "next/link";
import { openGraphFor } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { getContactWorlds } from "@/sanity/lib/queries";
import {
  contactFallbackLocations,
  formatHours,
  groupLocationsByCity,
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

const actionClass =
  "inline-flex min-h-[44px] xl:min-h-[32px] items-center text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

function LocationRow({ location }) {
  const whatsapp = waHref(location);
  const maps = mapsHref(location);
  const hours = formatHours(location.hours);

  return (
    <li className="border-b border-outline-variant" data-location-row>
      <article className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-2 xl:grid-cols-[minmax(160px,0.8fr)_minmax(260px,1.5fr)_minmax(300px,1.1fr)_150px] xl:items-start">
        <h3 className="font-display text-headline-sm uppercase leading-none text-on-surface md:col-start-1 md:row-start-1 xl:col-start-1 xl:text-headline-md">
          {location.brand}
        </h3>

        {location.address ? (
          <p className="text-body-md leading-relaxed text-on-surface-variant md:col-start-1 md:row-start-2 xl:col-start-2 xl:row-start-1">
            {location.address}
          </p>
        ) : null}

        <div className="md:col-start-2 md:row-start-1 xl:col-start-3 xl:row-start-1">
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="VIEW"
              className="inline-flex min-h-[44px] items-center gap-3 text-body-md font-medium text-primary underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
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

          {hours ? (
            <p className="mt-1 text-body-sm leading-relaxed text-on-surface-variant">
              {hours}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 md:col-start-2 md:row-start-2 md:justify-end xl:col-start-4 xl:row-start-1 xl:flex-col xl:items-end xl:justify-start xl:gap-x-0 xl:gap-y-1">
          {maps ? (
            <a
              href={maps}
              target="_blank"
              rel="noopener noreferrer"
              className={`${actionClass} underline underline-offset-4`}
            >
              Open in Maps <span aria-hidden="true">↗</span>
            </a>
          ) : null}

          <Link href={location.brandHref} className={actionClass}>
            View Brand <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </li>
  );
}

function CityGroup({ group }) {
  const headingId = `city-${group.key.replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <section aria-labelledby={headingId} data-city-group={group.key}>
      <h2
        id={headingId}
        className="flex items-baseline gap-2 pt-6 pb-1 font-label text-label-md uppercase tracking-[0.15em] text-on-surface-variant"
      >
        {group.city}
        <span aria-hidden="true">({group.locations.length})</span>
      </h2>
      <ul>
        {group.locations.map((location) => (
          <LocationRow key={location.id} location={location} />
        ))}
      </ul>
    </section>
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
  const groups = groupLocationsByCity(locations);

  return (
    <>
      <Header />

      <section className="bg-surface pt-28 pb-10 max-w-[1520px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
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
          <div className="border-t border-outline-variant">
            {groups.map((group) => (
              <CityGroup key={group.key} group={group} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </>
  );
}
