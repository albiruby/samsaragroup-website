import { openGraphFor, siteUrl } from "@/lib/site";
import { headers } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTitle from "@/components/PageTitle";
import CareerList from "@/components/CareerList.jsx";
import { getCareers, getCareerPage } from "@/sanity/lib/queries";
import { jsonLdHtml } from "@/lib/jsonld";
import { jobPostingSchema } from "@/lib/job-posting";

const SITE = "Samsara Group";

/**
 * Fallbacks for every editable string. They hold the values the page shipped with, so
 * an unreachable or empty CMS renders exactly what it always did.
 */
const DEFAULT = {
  eyebrow: "We're hiring",
  title: "Be part of our mission",
  intro:
    "We're looking for passionate people to join us on our mission. We value flat hierarchies, clear communication, and full ownership and responsibility.",
  positionsHeading: "Currently open positions",
  emptyEyebrow: "",
  emptyHeadline: "No open positions right now",
  emptyMessage: "Tidak ada lowongan terbuka di departemen ini saat ini.",
  emptyCtaLabel: "Send us a note",
  applyUrl:
    "https://docs.google.com/forms/d/e/1FAIpQLSfQUzrgPkm-u9dDYTFzgoWrS-W3R2rslWyAFVo18abRDsFneg/viewform?usp=sf_link",
  applyNote: "Don't see the right role? Send us a note and we'll keep you in mind.",
  seoTitle: `Career — ${SITE}`,
  seoDescription:
    "We're looking for passionate people to join our mission. Open positions across Samsara, Svarga, Acasa, Outpace and Grove.",
};

/** Only http(s) survives, so a CMS value can never turn Apply into a javascript: link. */
function safeUrl(value) {
  if (typeof value !== "string") return null;
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:" ? value : null;
  } catch {
    return null;
  }
}

export async function generateMetadata() {
  const page = await getCareerPage();
  return {
    title: page?.seoTitle || DEFAULT.seoTitle,
    description: page?.seoDescription || DEFAULT.seoDescription,
    alternates: { canonical: "/career" },
    openGraph: openGraphFor({
        path: "/career",
        title: page?.seoTitle || DEFAULT.seoTitle,
        description: page?.seoDescription || DEFAULT.seoDescription,
      }),
  };
}

export default async function CareerPageRoute() {
  const [page, { jobs, unavailable }] = await Promise.all([
    getCareerPage(),
    getCareers(),
  ]);
  const nonce = (await headers()).get("x-nonce");

  const copy = {
    eyebrow: page?.eyebrow || DEFAULT.eyebrow,
    title: page?.title || DEFAULT.title,
    intro: page?.intro || DEFAULT.intro,
    positionsHeading: page?.positionsHeading || DEFAULT.positionsHeading,
    emptyEyebrow: page?.emptyEyebrow || "",
    emptyHeadline: page?.emptyHeadline || DEFAULT.emptyHeadline,
    emptyMessage: page?.emptyMessage || DEFAULT.emptyMessage,
    emptyCtaLabel: page?.emptyCtaLabel || DEFAULT.emptyCtaLabel,
    applyNote: page?.applyNote ?? "",
  };

  const applyUrl = safeUrl(page?.applyUrl) || DEFAULT.applyUrl;

  /**
   * The CMS field description says an empty Posted At means "use today's date", so we
   * resolve that here rather than in the client component. This route renders once on
   * the server and the value travels down as a prop, which keeps the date identical
   * across both passes — the component itself never calls Date.
   */
  const defaultPostedAt = new Date().toISOString().slice(0, 10);

  /**
   * True only when the CMS answered and there is genuinely no active vacancy.
   * An unreachable CMS keeps the normal heading so we never claim "no jobs"
   * when we simply could not load them.
   */
  const noOpenPositions = !unavailable && jobs.length === 0;

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: copy.positionsHeading,
            url: siteUrl("/career"),
            numberOfItems: jobs.length,
            itemListElement: jobs.map((job, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: jobPostingSchema(job, applyUrl),
            })),
          }),
        }}
      />
      <Header />

      <section className="mx-auto grid w-full max-w-[1920px] items-center gap-x-16 gap-y-8 bg-surface px-6 pb-12 pt-28 lg:grid-cols-2 lg:px-10 lg:pb-16 lg:pt-32">
        <div>
          {copy.eyebrow ? <p className="mb-3 font-body text-body-md text-on-surface-variant">{copy.eyebrow}</p> : null}
          <PageTitle>{copy.title}</PageTitle>
          {copy.intro ? (
            <p className="mt-6 max-w-[60ch] font-body text-body-lg leading-relaxed text-on-surface">
              {copy.intro}
            </p>
          ) : null}
        </div>
        <div className="overflow-hidden">
          <img
            src="/ASSETS-SAMSARA/ambience/DSC08998.webp"
            alt="The coffee bar at Samsara"
            width={1920}
            height={1280}
            fetchPriority="high"
            className="photo-settle aspect-[3/2] w-full object-cover"
          />
        </div>
      </section>

      <section className={noOpenPositions || unavailable ? "bg-surface-container" : "bg-surface"}>
        <div className="mx-auto w-full max-w-[1920px] px-6 py-12 lg:px-10 lg:py-16">
        {unavailable ? (
          <p className="max-w-[60ch] text-body-lg leading-relaxed text-on-surface">
            Daftar lowongan sedang tidak dapat dimuat. Silakan hubungi kami langsung untuk
            informasi posisi yang terbuka.
          </p>
        ) : noOpenPositions ? (
          <div className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
            <div>
              {copy.emptyEyebrow ? <p className="mb-3 font-body text-body-md text-on-surface-variant">{copy.emptyEyebrow}</p> : null}
              <h2 className="text-balance font-display text-[clamp(24px,7vw,32px)] uppercase leading-[1.1] tracking-[-0.01em] text-on-surface lg:text-[36px]">{copy.emptyHeadline}</h2>
            </div>
            <div>
              {copy.emptyMessage ? (
                <p className="text-body-lg leading-relaxed text-on-surface">{copy.emptyMessage}</p>
              ) : null}
              {copy.applyNote ? (
                <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">{copy.applyNote}</p>
              ) : null}
              {applyUrl ? (
                <a
                  href={applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex min-h-[48px] items-center bg-primary px-7 font-body text-body-md text-on-primary transition-colors hover:bg-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
                >
                  {copy.emptyCtaLabel}
                </a>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <h2 className="mb-6 text-balance font-display text-[clamp(24px,7vw,32px)] uppercase leading-[1.1] tracking-[-0.01em] text-on-surface lg:text-[36px]">{copy.positionsHeading}</h2>
            <CareerList
              jobs={jobs}
              applyUrl={applyUrl}
              emptyMessage={copy.emptyMessage}
              applyNote={copy.applyNote}
              defaultPostedAt={defaultPostedAt}
            />
          </>
        )}
        </div>
      </section>

      <Footer />
    </>
  );
}