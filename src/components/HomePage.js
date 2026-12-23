import Link from "next/link";
import Preloader from "@/components/Preloader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeHero from "@/components/HomeHero";
import BrandStrip from "@/components/BrandStrip";
import ScrollReveal from "@/components/ScrollReveal";
import ImageParallax from "@/components/ImageParallax";
import NumberCounter from "@/components/NumberCounter";
import ScrollMarquee from "@/components/ScrollMarquee";
import { BRAND_COPY } from "@/lib/brands-copy";
import { brandColor } from "@/lib/brand-colors";
import { sentenceCase } from "@/lib/pick";
import { sizedUrl } from "@/sanity/lib/image";

/**
 * Used only when the CMS returns no cards at all, so a Sanity outage cannot leave
 * the brand grid empty. On the happy path these come from the world documents.
 */
const fallbackWorlds = BRAND_COPY.map(({ slug, name, title, disciplines }) => ({
  name,
  tagline: title,
  disciplines,
  href: `/${slug}`,
  color: brandColor(slug),
  logo: null,
  photo: null,
  card: null,
}));

const HOME_BRAND_LIMIT = 6;

const fallbackMarquee = [
  { src: "/ASSETS-SAMSARA/ambience/DSC09421.webp", brand: "Samsara" },
  { src: "/ASSETS-SVARGA/ADR (1 of 15).webp", brand: "Svarga" },
  { src: "/ASSETS-ACASA/ADR-06545.webp", brand: "Acasa" },
  { src: "/ASSETS-SAMSARA/ambience/DSC09072.webp", brand: "Samsara" },
  { src: "/ASSETS-SVARGA/ADR (3 of 15).webp", brand: "Svarga" },
  { src: "/ASSETS-ACASA/ADR-06480.webp", brand: "Acasa" },
  { src: "/ASSETS-SAMSARA/ambience/DSC08998.webp", brand: "Samsara" },
  { src: "/ASSETS-SVARGA/ADR (2 of 4).webp", brand: "Svarga" },
  { src: "/ASSETS-ACASA/ADR-06368.webp", brand: "Acasa" },
  { src: "/ASSETS-SAMSARA/ambience/DSC08575.webp", brand: "Samsara" },
  { src: "/ASSETS-SVARGA/ADR (1 of 7).webp", brand: "Svarga" },
  { src: "/ASSETS-ACASA/ADR-06529.webp", brand: "Acasa" },
];

export default function HomePage({ marqueeImages, home, brandCards, totalBrands }) {
  const slides = marqueeImages?.length ? marqueeImages : fallbackMarquee;
  const worlds = brandCards?.length
    ? brandCards.map((c) => ({
        name: c.name,
        tagline: c.tagline,
        disciplines: c.disciplines,
        href: c.href,
        color: c.color,
        logo: c.logo,
        photo: c.heroPhoto || c.image ? sizedUrl(c.heroPhoto || c.image, 1600) : c.fallback,
        card: c.image || c.heroPhoto ? sizedUrl(c.image || c.heroPhoto, 800) : c.fallback,
      }))
    : fallbackWorlds;
  const total = Math.max(Number(totalBrands) || 0, worlds.length);
  const [aboutLine1, aboutLine2] = sentenceCase(
    `${home.aboutHeadingLine1}\n${home.aboutHeadingLine2}`
  ).split("\n");
  const showCtaTile = worlds.length > 0 && worlds.length < HOME_BRAND_LIMIT;
  const showSeeAllLink = total > worlds.length && !showCtaTile;
  const cells = worlds.length + (showCtaTile ? 1 : 0);
  const lgFillers = cells ? (3 - (cells % 3)) % 3 : 0;

  return (
    <>
      <Preloader />
      <Header />
      <div className="w-full bg-surface">

        <HomeHero home={home} brands={worlds} total={total} />

        {/* ── About ── */}
        <section className="bg-surface w-full">
          <div className="max-w-[1920px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center">
              <div>
                <h2 className="mb-6 font-display text-[34px] font-medium leading-[1.05] tracking-tight text-on-surface md:text-[42px] lg:text-headline-lg">
                  <span className="block">{aboutLine1}</span>{" "}
                  <span className="block">{aboutLine2}</span>
                </h2>
                <p className="max-w-[44ch] text-pretty font-body text-body-lg leading-relaxed text-on-surface lg:text-[18px]">
                  {home.aboutBody}
                </p>
                <Link
                  href={home.aboutCtaHref}
                  className="mt-8 inline-flex min-h-[48px] items-center border border-on-surface px-6 font-body text-body-sm font-semibold text-on-surface transition-colors hover:bg-on-surface hover:text-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
                >
                  {sentenceCase(home.aboutCtaLabel)}
                </Link>
              </div>
              <ScrollReveal effect="uncover">
                <ImageParallax className="relative h-[260px] sm:h-[360px] lg:h-[480px] xl:h-[560px]">
                  <div className="img-zoom-out h-full w-full">
                    <img src={home.aboutImageUrl} alt={home.aboutImageAlt} width={1920} height={1280} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                </ImageParallax>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ── Brands ── */}
        <section id="home-brands" className="scroll-mt-16 bg-surface-container-low w-full lg:scroll-mt-20">
          <div className="max-w-[1920px] mx-auto px-6 lg:px-10 py-14 lg:py-20">
            <span className="font-label text-body-sm uppercase tracking-[0.15em] text-on-surface-variant mb-2 block">{home.brandsEyebrow}</span>
            <div className="flex items-end gap-4 mb-4 lg:mb-6">
              <h2 className="font-display text-[28px] lg:text-[36px] uppercase leading-[1.05] tracking-tight text-on-surface">
                {home.brandsHeading}
              </h2>
            </div>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed max-w-[60ch] mb-4">
              {home.brandsBody}
            </p>
            <p className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant mb-6">
              <NumberCounter target={total} duration={1000} /> {home.brandsCounterLabel}
            </p>
            <BrandStrip brands={worlds} total={total} />
            {worlds.length ? (
              <div className="hidden grid-cols-3 gap-px bg-outline-variant pointer-desktop:grid">
                {worlds.map((world) => (
                  <Link
                    key={world.name}
                    href={world.href}
                    data-brand-card="true"
                    style={{ "--brand": world.color }}
                    className="group block bg-surface-container-low p-5 text-on-surface transition-colors duration-300 hover:bg-(--brand) hover:text-white focus-visible:bg-(--brand) focus-visible:text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white motion-reduce:transition-none lg:p-8"
                  >
                    <span className="mb-2 block font-body text-body-md">{world.tagline}</span>
                    <h3 className="mb-2 font-display text-headline-sm uppercase">{world.name}</h3>
                    <p className="font-body text-body-md">{world.disciplines}</p>
                  </Link>
                ))}
                {showCtaTile ? (
                  <Link
                    href="/brands"
                    className="group card-hover bg-surface-container-low p-5 lg:p-8 hover:bg-surface transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-[-2px]"
                  >
                    <span className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant block mb-2">THE FULL COLLECTION</span>
                    <h3 className="font-display text-headline-sm uppercase text-on-surface mb-2 group-hover:text-terracotta transition-colors">SEE ALL BRANDS</h3>
                    <p className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant inline-flex items-center gap-2">
                      EXPLORE
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                        <path d="M1 7h12M8 2l5 5-5 5" />
                      </svg>
                    </p>
                  </Link>
                ) : null}
                {Array.from({ length: lgFillers }).map((_, i) => (
                  <div key={`lg-filler-${i}`} className="bg-surface-container-low" aria-hidden="true" />
                ))}
              </div>
            ) : (
              <p className="text-body-md text-on-surface-variant">No brands published yet.</p>
            )}
            {showSeeAllLink ? (
              <div className="mt-8 hidden justify-end pointer-desktop:flex">
                <Link
                  href="/brands"
                  className="group inline-flex min-h-[44px] items-center gap-3 font-label text-body-sm uppercase tracking-[0.1em] text-on-surface underline underline-offset-4 transition-colors hover:text-terracotta focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-2"
                >
                  See all {total} brands
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                    <path d="M1 7h12M8 2l5 5-5 5" />
                  </svg>
                </Link>
              </div>
            ) : null}
          </div>
        </section>

        {/* ── Marquee ── */}
        <section className="bg-surface w-full overflow-hidden py-6">
          <ScrollMarquee className="marquee-track" baseSpeed={70} data-cursor="DRAG">
            <div className="marquee-content">
              {slides.map((item, i) => (
                <div key={i} className="marquee-item">
                  <img src={item.src} alt={item.alt || `${item.brand} experience`} loading="lazy" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
            <div className="marquee-content" aria-hidden="true">
              {slides.map((item, i) => (
                <div key={`dup-${i}`} className="marquee-item">
                  <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          </ScrollMarquee>
        </section>

      </div>
      <Footer />
    </>
  );
}
