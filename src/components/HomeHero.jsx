"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import HeadlineLines from "@/components/HeadlineLines";

/** How long each photo stays before the next one fades in. */
const ROTATE_MS = 3000;

/**
 * The first screen. With a mouse on a large screen: headline plus the home brands,
 * transparent over the photo. On phones and tablets there is nothing to hover, so it
 * is the headline and one button to the brand cards further down.
 *
 * The background moves through the main photo and every brand's photo. Pointing at or
 * focusing a brand fills its cell with its colour and holds its photo. Photos load
 * one ahead, starting after the page itself, so they never compete with the main
 * image. Nothing moves for visitors who ask for reduced motion or data saving.
 */
export default function HomeHero({ home, brands, total }) {
  const sectionRef = useRef(null);
  const loaded = useRef(new Set());
  const waitingFor = useRef(null);
  const [mode, setMode] = useState("off"); // off | playing | paused
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);
  const [broken, setBroken] = useState([]);
  /** How many brand photos may load so far. */
  const [depth, setDepth] = useState(0);
  const [frame, setFrame] = useState({ current: null, previous: null });

  const photos = brands.filter((brand) => brand.photo && !broken.includes(brand.href));
  const hrefs = photos.map((brand) => brand.href);
  const position = hrefs.indexOf(frame.current);
  // null is the main photo; it follows the last brand.
  const next = hrefs[position + 1] ?? null;

  const show = (href) => {
    if (href !== null && !loaded.current.has(href)) {
      waitingFor.current = href;
      return;
    }
    waitingFor.current = null;
    setDepth((value) => Math.max(value, hrefs.indexOf(href) + 2));
    setFrame((value) =>
      value.current === href ? value : { current: href, previous: value.current }
    );
  };

  const highlight = (href) => {
    setHeld(true);
    setDepth(brands.length);
    if (hrefs.includes(href)) show(href);
  };

  const release = () => {
    waitingFor.current = null;
    setHeld(false);
    // Without the rotation there is no next photo to bring the main one back.
    if (mode !== "playing") show(null);
  };

  useEffect(() => {
    const start = () => {
      const still =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        navigator.connection?.saveData;
      if (still) return;
      setMode("playing");
      setDepth((value) => Math.max(value, 1));
    };
    let timer;
    const afterLoad = () => {
      timer = setTimeout(start, 0);
    };
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(sectionRef.current);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", afterLoad);
      observer.disconnect();
    };
  }, []);

  const rotating = mode === "playing" && !held && visible && photos.length > 0;
  useEffect(() => {
    if (!rotating) return undefined;
    const timer = setTimeout(() => show(next), ROTATE_MS);
    return () => clearTimeout(timer);
    // `show` only reads refs and the list that `next` comes from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rotating, frame.current, next]);

  return (
    <section
      ref={sectionRef}
      className="relative flex h-[100svh] min-h-[360px] w-full flex-col overflow-hidden bg-primary"
    >
      <img
        src={home.heroImageUrl}
        alt={home.heroImageAlt}
        width={1920}
        height={1280}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      {photos.slice(0, depth).map((brand) => {
        const isCurrent = brand.href === frame.current;
        const isPrevious = brand.href === frame.previous;
        // The new photo fades in over the old one, which stays put underneath. Only
        // the return to the main photo fades the old one out.
        const layer = isCurrent
          ? "z-[2] opacity-100 transition-opacity"
          : isPrevious
            ? frame.current === null
              ? "z-[1] opacity-0 transition-opacity"
              : "z-[1] opacity-100"
            : "opacity-0";
        return (
          <img
            key={brand.href}
            src={brand.photo}
            alt=""
            data-hero-photo={brand.href}
            onLoad={() => {
              loaded.current.add(brand.href);
              if (waitingFor.current === brand.href) show(brand.href);
            }}
            onError={() => setBroken((list) => [...list, brand.href])}
            className={`absolute inset-0 h-full w-full object-cover duration-500 motion-reduce:transition-none ${layer}`}
          />
        );
      })}
      <div className="absolute inset-0 z-[3] bg-gradient-to-t from-black/80 via-black/40 to-black/70" />

      <div className="hero-stagger relative z-10 mt-auto flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-6 pb-10 lg:px-10 pointer-desktop:pb-8">
        <h1 className="max-w-5xl font-display text-[clamp(30px,min(5vw,10svh),60px)] uppercase leading-none tracking-wide text-white">
          <HeadlineLines lines={[home.heroLine1, home.heroLine2]} />
        </h1>
        <div className="flex items-center gap-3">
          {brands.length ? (
            <a
              href="#home-brands"
              className="inline-flex min-h-[48px] items-center border border-white px-6 font-body text-body-md text-white transition-colors active:bg-white active:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white pointer-desktop:hidden"
            >
              Explore our brands
            </a>
          ) : null}
          {total > brands.length ? (
            <Link
              href="/brands"
              className="hidden font-body text-body-sm text-white underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white pointer-desktop:block"
            >
              See all {total} brands
            </Link>
          ) : null}
          {mode !== "off" && photos.length ? (
            <button
              type="button"
              onClick={() => setMode(mode === "playing" ? "paused" : "playing")}
              aria-label={mode === "playing" ? "Pause background photos" : "Play background photos"}
              className="inline-flex h-12 w-12 items-center justify-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white pointer-desktop:h-8 pointer-desktop:w-8"
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d={mode === "playing" ? "M4 3h2.5v10H4zM9.5 3H12v10H9.5z" : "M4.5 2.5v11l8.5-5.5z"} />
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      <nav aria-label="Our brands" className="relative z-10 hidden pointer-desktop:block">
        <ul className="grid auto-cols-fr grid-flow-col divide-x divide-white/40 border-t border-white/40">
          {brands.map((brand) => (
            <li
              key={brand.href}
              style={{ "--brand": brand.color }}
              className="min-w-0"
            >
              <Link
                href={brand.href}
                onPointerEnter={(event) => event.pointerType === "mouse" && highlight(brand.href)}
                onPointerLeave={release}
                onFocus={() => highlight(brand.href)}
                onBlur={release}
                className="flex h-full flex-col items-center gap-3 px-3 py-[clamp(12px,2.6svh,24px)] text-center text-white transition-colors duration-300 hover:bg-(--brand) focus-visible:bg-(--brand) focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white active:bg-(--brand) motion-reduce:transition-none"
              >
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="h-9 w-full max-w-[136px] object-contain brightness-0 invert"
                  />
                ) : (
                  <span className="flex min-h-9 max-w-full items-center">
                    <span className="line-clamp-2 max-w-full break-words font-display text-[17px] uppercase leading-tight">
                      {brand.name}
                    </span>
                  </span>
                )}
                <span className="line-clamp-2 max-w-full font-body text-body-sm">
                  {brand.tagline}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
