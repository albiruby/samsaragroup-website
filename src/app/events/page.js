import { openGraphFor, siteUrl } from "@/lib/site";
import Link from "next/link";
import { headers } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BrandGrid from "@/components/BrandGrid";
import PageTitle from "@/components/PageTitle";
import EventList from "@/components/EventList";
import { footerSocial } from "@/lib/nav";
import { getBrandCards } from "@/sanity/lib/brands";
import { getEvents, getEventsPage } from "@/sanity/lib/queries";
import { jsonLdHtml } from "@/lib/jsonld";

/** Served from the CMS so an editor can change the title and description without a deploy. */
export async function generateMetadata() {
  const page = await getEventsPage();
  const title = page?.seoTitle || "Events — Samsara Group";
  const description =
    page?.seoDescription ||
    "Upcoming gatherings, performances, and curated experiences by Samsara Group.";
  return {
    title,
    description,
    alternates: { canonical: "/events" },
    openGraph: openGraphFor({ path: "/events", title, description }),
  };
}

const emptyLinkClass =
  "inline-flex min-h-[48px] items-center border border-on-surface px-7 font-body text-body-md text-on-surface transition-colors hover:bg-on-surface hover:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2";

export default async function EventsPage() {
  const [events, pageDoc] = await Promise.all([getEvents(), getEventsPage()]);
  const nonce = (await headers()).get("x-nonce");
  const brands = events.length ? [] : await getBrandCards();
  const eyebrow = pageDoc?.eyebrow || "UPCOMING";
  const headline = pageDoc?.title || "EVENTS";
  const emptyMessage = pageDoc?.emptyMessage || "No upcoming events at this time.";

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Samsara Group Events",
url: siteUrl("/events"),
              itemListElement: events.map((event, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "Event",
                name: event.title,
                startDate: event.date,
                location: {
                  "@type": "Place",
                  name: event.location,
                },
                organizer: {
                  "@type": "Organization",
                  name: "Samsara Group",
                },
              },
            })),
          }),
        }}
      />
      <Header />

      <section className="mx-auto w-full max-w-[1920px] px-6 lg:px-10 bg-surface pb-12 pt-28 lg:pb-16 lg:pt-32">
        <p className="mb-4 font-body text-body-md text-on-surface-variant">{eyebrow}</p>
        <PageTitle className="mb-6 lg:mb-8">{headline}</PageTitle>

        {events.length === 0 ? (
          <div className="grid gap-x-16 gap-y-6 border-y border-outline-variant py-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <p className="font-display text-headline-sm leading-tight text-on-surface">
              {emptyMessage}
            </p>
            <div className="flex flex-wrap gap-3">
              {brands.length ? null : (
                <Link href="/brands" className={emptyLinkClass}>
                  Explore our brands
                </Link>
              )}
              {footerSocial.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={emptyLinkClass}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        ) : (
          <EventList events={events} />
        )}

        {brands.length ? (
          <div className="mt-12 lg:mt-16">
            <h2 className="mb-6 font-display text-headline-sm uppercase leading-tight text-on-surface lg:mb-8 lg:text-[36px]">
              Visit our places
            </h2>
            <BrandGrid brands={brands} motion="rise" />
          </div>
        ) : null}
      </section>

      <Footer />
    </>
  );
}
