"use client";

import { useEffect } from "react";
import Link from "next/link";
import Preloader from "@/components/Preloader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TextClipReveal from "@/components/TextClipReveal";
import ImageParallax from "@/components/ImageParallax";
import NumberCounter from "@/components/NumberCounter";
import ScrollMarquee from "@/components/ScrollMarquee";
import { BRAND_COPY } from "@/lib/brands-copy";

/**
 * Used only when the CMS returns no cards at all, so a Sanity outage cannot leave
 * the brand grid empty. On the happy path these come from the world documents.
 */
const fallbackWorlds = BRAND_COPY.map(({ slug, name, title, disciplines }) => ({
  name,
  tagline: title,
  disciplines,
  href: `/${slug}`,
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
      }))
    : fallbackWorlds;
  const total = Math.max(Number(totalBrands) || 0, worlds.length);
  const showCtaTile = worlds.length > 0 && worlds.length < HOME_BRAND_LIMIT;
  const showSeeAllLink = total > worlds.length && !showCtaTile;
  const cells = worlds.length + (showCtaTile ? 1 : 0);
  const mdFillers = cells ? (2 - (cells % 2)) % 2 : 0;
  const lgFillers = cells ? (3 - (cells % 3)) % 3 : 0;
  useEffect(() => {
    const timer = setTimeout(() => {
      document.querySelector(".hero-stagger")?.classList.add("entered");
    }, 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Preloader />
      <Header />
      <div className="w-full bg-surface">

        {/* ── Hero ── */}
        <section className="relative w-full h-[100dvh] min-h-[600px] overflow-hidden">
          <img
            src={home.heroImageUrl}
            alt={home.heroImageAlt}
            width={1920}
            height={1280}
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
          <div className="relative z-10 h-full flex flex-col justify-end px-6 lg:px-10 pb-16 lg:pb-24">
            <div className="hero-stagger">
              <h1 className="font-display font-bold text-headline-lg-mobile md:text-headline-lg lg:text-display-hero uppercase leading-[0.95] tracking-wider text-white max-w-5xl">
                {home.heroLine1}<br />
                <span className="text-white/80">{home.heroLine2}</span>
              </h1>
            </div>
          </div>
        </section>

        {/* ── About ── */}
        <section className="bg-surface w-full">
          <div className="max-w-[1520px] mx-auto px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <div>
                <span className="font-label text-body-sm uppercase tracking-[0.15em] text-on-surface-variant mb-3 block">{home.aboutEyebrow}</span>
                <TextClipReveal>
                  <h2 className="font-display text-headline-md lg:text-headline-md uppercase leading-[0.95] tracking-tight mb-5 text-on-surface">
                    {home.aboutHeadingLine1}<br />{home.aboutHeadingLine2}
                  </h2>
                </TextClipReveal>
                <p className="font-body text-body-lg text-on-surface-variant leading-relaxed max-w-lg">
                  {home.aboutBody}
                </p>
                <Link
                  href={home.aboutCtaHref}
                  className="mt-6 inline-flex items-center gap-3 bg-primary px-8 py-4 text-label-caps-sm uppercase tracking-widest text-on-primary transition-colors hover:bg-primary-container"
                >
                  {home.aboutCtaLabel}
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 6h10M7 2l4 4-4 4" /></svg>
                </Link>
              </div>
              <ImageParallax className="relative h-[400px] lg:h-[500px]">
                <div className="img-zoom-out h-full w-full">
                  <img src={home.aboutImageUrl} alt={home.aboutImageAlt} width={1920} height={1280} loading="lazy" className="h-full w-full object-cover" />
                </div>
              </ImageParallax>
            </div>
          </div>
        </section>

        {/* ── Four Worlds ── */}
        <section className="bg-surface-container-low w-full">
          <div className="max-w-[1520px] mx-auto px-6 lg:px-10 py-10 lg:py-16">
            <span className="font-label text-body-sm uppercase tracking-[0.15em] text-on-surface-variant mb-2 block">{home.brandsEyebrow}</span>
            <div className="flex items-end gap-4 mb-4 lg:mb-6">
              <TextClipReveal>
                <h2 className="font-display text-headline-md lg:text-headline-lg uppercase leading-[0.95] tracking-tight text-on-surface">
                  {home.brandsHeading}
                </h2>
              </TextClipReveal>
            </div>
            <p className="font-body text-body-lg text-on-surface-variant leading-relaxed max-w-xl mb-6 lg:mb-8">
              {home.brandsBody}
            </p>
            <p className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant mb-6 lg:mb-8">
              <NumberCounter target={total} duration={1000} /> {home.brandsCounterLabel}
            </p>
            {worlds.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-outline-variant">
                {worlds.map((world) => (
                  <Link key={world.name} href={world.href} data-brand-card="true" className="group card-hover bg-surface-container-low p-5 lg:p-6 hover:bg-surface transition-colors">
                    <span className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant block mb-2">{world.tagline}</span>
                    <h3 className="font-display text-headline-sm uppercase text-on-surface mb-1 group-hover:text-terracotta transition-colors">{world.name}</h3>
                    <p className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant">{world.disciplines}</p>
                  </Link>
                ))}
                {showCtaTile ? (
                  <Link
                    href="/brands"
                    className="group card-hover bg-surface-container-low p-5 lg:p-6 hover:bg-surface transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-terracotta focus-visible:outline-offset-[-2px]"
                  >
                    <span className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant block mb-2">THE FULL COLLECTION</span>
                    <h3 className="font-display text-headline-sm uppercase text-on-surface mb-1 group-hover:text-terracotta transition-colors">SEE ALL BRANDS</h3>
                    <p className="font-label text-body-sm uppercase tracking-[0.1em] text-on-surface-variant inline-flex items-center gap-2">
                      EXPLORE
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform group-hover:translate-x-1" aria-hidden="true">
                        <path d="M1 7h12M8 2l5 5-5 5" />
                      </svg>
                    </p>
                  </Link>
                ) : null}
                {Array.from({ length: mdFillers }).map((_, i) => (
                  <div key={`md-filler-${i}`} className="hidden md:block lg:hidden bg-surface-container-low" aria-hidden="true" />
                ))}
                {Array.from({ length: lgFillers }).map((_, i) => (
                  <div key={`lg-filler-${i}`} className="hidden lg:block bg-surface-container-low" aria-hidden="true" />
                ))}
              </div>
            ) : (
              <p className="text-body-md text-on-surface-variant">No brands published yet.</p>
            )}
            {showSeeAllLink ? (
              <div className="mt-6 flex justify-end lg:mt-8">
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
