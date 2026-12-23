import { openGraphFor, siteUrl, SITE_URL } from "@/lib/site";
import { headers } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTitle from "@/components/PageTitle";
import ScrollReveal from "@/components/ScrollReveal";
import ImageParallax from "@/components/ImageParallax";
import { jsonLdHtml } from "@/lib/jsonld";
import { getAboutPage } from "@/sanity/lib/queries";
import { sizedUrl } from "@/sanity/lib/image";

/**
 * Fallbacks for every string and image the About page renders. An empty field in
 * the Studio, or a CMS that cannot be reached, falls back to these rather than
 * leaving a gap in the page.
 */
const ABOUT_DEFAULTS = {
  eyebrow: "ABOUT US",
  titleLine1: "MANY IDENTITIES,",
  titleLine2: "ONE STANDARD.",
  intro: [
    "Samsara Group is a lifestyle and hospitality group that develops and operates distinct destination concepts across Indonesia, from full-service dining and heritage restaurants to resort stays, wellness cafés, and neighborhood coffee.",
    "Each concept carries its own name, its own character, and its own standard — together forming a single philosophy of intentional living.",
  ],
  heroImageUrl: "/ASSETS-SAMSARA/ambience/DSC08913.webp",
  heroImageAlt: "Samsara Group",
  visionEyebrow: "VISION",
  visionHeading: "A PLACE FOR EVERY TURN OF LIFE",
  visionBody:
    "Life moves in cycles, and so do the places we return to. Our vision is to build distinctly Indonesian destinations for every moment along the way, each with its own character, all made with the same care.",
  philosophyEyebrow: "PHILOSOPHY",
  philosophyHeading: "APPROACH & PRINCIPLES",
  philosophy: [
    {
      title: "ROOTS",
      body: "Same concept, local accent. Every location keeps its brand's soul while drawing from the city it calls home.",
    },
    {
      title: "CHARACTER",
      body: "No two of our places are alike. Each concept is given its own identity, its own voice, and its own reason to exist.",
    },
    {
      title: "CRAFT",
      body: "Every detail matters, from the cup to the ceiling. We pursue mastery in what we make and how we serve.",
    },
    {
      title: "RITUAL",
      body: "We design around the moments people repeat: the morning run, the long dinner, the weekend away, the family gathering.",
    },
    {
      title: "COLLABORATION",
      body: "We open our places to chefs, artists, musicians, baristas, makers, even fellow F&B brands. The best experiences we create are rarely made alone.",
    },
    {
      title: "RETURN",
      body: "True to the cycle our name comes from, we build for the second visit, not just the first. Places made to last, and to come back to.",
    },
  ],
};

import { pick as isi } from "@/lib/pick";
const isiArray = (nilai, bawaan) =>
  Array.isArray(nilai) && nilai.filter((x) => typeof x === "string" && x.trim()).length
    ? nilai.filter((x) => typeof x === "string" && x.trim())
    : bawaan;

/** Exactly six cards, because the Studio validates `philosophy.length == 6`. */
const isiPhilosophy = (nilai, bawaan) => {
  const cleaned = Array.isArray(nilai)
    ? nilai.filter((c) => c?.title && c?.body)
    : [];
  return cleaned.length === 6 ? cleaned : bawaan;
};

export async function generateMetadata() {
  const doc = await getAboutPage();
  const title = isi(doc?.seoTitle, "About — Samsara Group");
  const description = isi(
    doc?.seoDescription,
    "Samsara Group is a hospitality group building distinctly Indonesian destinations on heritage, craft, and place."
  );
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: openGraphFor({ path: "/about", title, description }),
  };
}

export default async function AboutPage() {
  const nonce = (await headers()).get("x-nonce");
  const doc = await getAboutPage();

  const eyebrow = isi(doc?.eyebrow, ABOUT_DEFAULTS.eyebrow);
  const titleLine1 = isi(doc?.titleLine1, ABOUT_DEFAULTS.titleLine1);
  const titleLine2 = isi(doc?.titleLine2, ABOUT_DEFAULTS.titleLine2);
  const intro = isiArray(doc?.intro, ABOUT_DEFAULTS.intro);
  const heroImageUrl = doc?.heroImage
    ? sizedUrl(doc.heroImage, 1600)
    : ABOUT_DEFAULTS.heroImageUrl;
  const heroImageAlt = isi(doc?.heroImageAlt, ABOUT_DEFAULTS.heroImageAlt);

  const visionEyebrow = isi(doc?.visionEyebrow, ABOUT_DEFAULTS.visionEyebrow);
  const visionHeading = isi(doc?.visionHeading, ABOUT_DEFAULTS.visionHeading);
  const visionBody = isi(doc?.visionBody, ABOUT_DEFAULTS.visionBody);

  const philosophyEyebrow = isi(doc?.philosophyEyebrow, ABOUT_DEFAULTS.philosophyEyebrow);
  const philosophyHeading = isi(doc?.philosophyHeading, ABOUT_DEFAULTS.philosophyHeading);
  const philosophy = isiPhilosophy(doc?.philosophy, ABOUT_DEFAULTS.philosophy);

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: jsonLdHtml({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About Samsara Group",
            "url": siteUrl("/about"),
            mainEntity: {
              "@type": "Organization",
              name: "Samsara Group",
              "url": SITE_URL,
              description:
                "A lifestyle and hospitality group developing and operating distinct destination concepts across Indonesia.",
            },
          }),
        }}
      />
      <Header />

      {/* ── Title, introduction, photo ── */}
      <section className="mx-auto grid w-full max-w-[1920px] items-center gap-x-16 gap-y-8 bg-surface px-6 pb-12 pt-28 lg:grid-cols-2 lg:px-10 lg:pb-16 lg:pt-32">
        <div>
          <p className="mb-3 font-body text-body-md text-on-surface-variant">{eyebrow}</p>
          <PageTitle>
            {titleLine1}
            {titleLine2 ? <br /> : null}
            {titleLine2}
          </PageTitle>
          <div className="mt-6 max-w-[60ch] space-y-4 font-body text-body-lg leading-relaxed text-on-surface">
            {intro.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>
        <ImageParallax className="aspect-[3/2]">
          <img src={heroImageUrl} alt={heroImageAlt} fetchPriority="high" className="h-full w-full object-cover" />
        </ImageParallax>
      </section>

      {/* ── Vision ── */}
      <section className="w-full bg-surface-container">
        <div className="mx-auto w-full max-w-[1920px] px-6 lg:px-10 grid gap-x-16 gap-y-4 py-12 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="mb-3 font-body text-body-md text-on-surface-variant">{visionEyebrow}</p>
            <h2 className="text-balance font-display text-[clamp(24px,7vw,32px)] uppercase leading-[1.1] tracking-[-0.01em] text-on-surface lg:text-[36px]">{visionHeading}</h2>
          </div>
          <p className="max-w-[60ch] self-end font-body text-body-lg leading-relaxed text-on-surface">
            {visionBody}
          </p>
        </div>
      </section>

      {/* ── Philosophy ── */}
      <section className="mx-auto w-full max-w-[1920px] bg-surface px-6 py-14 lg:px-10 lg:py-20">
        <p className="mb-3 font-body text-body-md text-on-surface-variant">{philosophyEyebrow}</p>
        <h2 className="text-balance font-display text-[clamp(24px,7vw,32px)] uppercase leading-[1.1] tracking-[-0.01em] text-on-surface lg:text-[36px]">{philosophyHeading}</h2>
        <ul className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {philosophy.map((item, i) => (
            <ScrollReveal as="li" key={item.title} effect="draw" className="draw-line pt-4" delay={(i % 3) * 120}>
              <h3 className="font-display text-title-lg uppercase leading-tight text-on-surface">
                {item.title}
              </h3>
              <p className="mt-3 font-body text-body-md leading-relaxed text-on-surface-variant">{item.body}</p>
            </ScrollReveal>
          ))}
        </ul>
      </section>

      <Footer />
    </>
  );
}
