"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ZoomableImage from "@/components/ZoomableImage";

/**
 * Menu flipbook powered by the open-source StPageFlip engine (MIT).
 *
 * We intentionally do not embed flipbookhtml5 or any hosted product. The
 * page-turn engine is self-hosted through the `page-flip` dependency; the
 * data source, controls, sizing, fallback grid, and Sanity integration live
 * here.
 */

function visiblePages(flip, total) {
  if (!flip) return [0];
  const index = flip.getCurrentPageIndex();
  if (flip.getOrientation() === "portrait" || index <= 0) return [index];
  if (index % 2 === 0) return [index];
  return index + 1 < total ? [index, index + 1] : [index];
}

const INITIAL_PAGES = 6;
const LOOKAHEAD = 6;

/** Sanity serves resized variants from the asset URL, so the flipbook does not
 *  need to pull the full 1920px original for a 380px page. */
function pageSrcSet(src) {
  if (!src || !src.includes("cdn.sanity.io/images/")) return undefined;
  const base = src.split("?")[0];
  return `${base}?w=720&auto=format 720w, ${base}?w=1200&auto=format 1200w`;
}

export default function MenuFlipbook({ images = [], heading = "MENU" }) {
  const total = images.length;
  const bookRef = useRef(null);
  const pageRefs = useRef([]);
  const flipRef = useRef(null);
  const tapRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [loadedUntil, setLoadedUntil] = useState(Math.min(total, INITIAL_PAGES));
  const [label, setLabel] = useState(total ? `1 / ${total}` : "");
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(total > 1);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let disposed = false;
    let flip = null;

    async function start() {
      if (!bookRef.current || !total) return;
      const { PageFlip } = await import("page-flip");
      if (disposed || !bookRef.current) return;

      const pages = pageRefs.current.filter(Boolean);
      if (!pages.length) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      flip = new PageFlip(bookRef.current, {
        width: 1920,
        height: 2715,
        size: "stretch",
        minWidth: 340,
        maxWidth: 760,
        minHeight: 480,
        maxHeight: 1080,
        drawShadow: true,
        maxShadowOpacity: reduceMotion ? 0.3 : 0.55,
        flippingTime: reduceMotion ? 1 : 700,
        usePortrait: true,
        autoSize: true,
        showCover: true,
        mobileScrollSupport: true,
        swipeDistance: 30,
        showPageCorners: true,
        clickEventForward: true,
        disableFlipByClick: false,
        startPage: 0,
        startZIndex: 0,
      });

      const sync = () => {
        if (disposed || !flip) return;
        const visible = visiblePages(flip, total);
        const last = visible[visible.length - 1];
        const startPage = visible[0] + 1;
        const endPage = last + 1;
        setLabel(
          visible.length > 1 ? `${startPage}–${endPage} / ${total}` : `${startPage} / ${total}`
        );
        setCanPrev(flip.getCurrentPageIndex() > 0);
        setCanNext(last < total - 1);
        setLoadedUntil((previous) => {
          const next = Math.min(total, last + LOOKAHEAD + 1);
          return next > previous ? next : previous;
        });
      };

      flip.on("init", sync);
      flip.on("flip", sync);
      flip.on("changeOrientation", sync);
      flip.loadFromHTML(pages);
      flipRef.current = flip;
      setReady(true);
      sync();
    }

    start().catch((error) => {
      console.error("Menu flipbook failed to start:", error);
    });

    return () => {
      disposed = true;
      flipRef.current = null;
      if (flip) flip.destroy?.();
    };
  }, [total]);

  const goNext = useCallback(() => {
    if (flipRef.current && canNext) flipRef.current.flipNext("top");
  }, [canNext]);

  const goPrev = useCallback(() => {
    if (flipRef.current && canPrev) flipRef.current.flipPrev("top");
  }, [canPrev]);

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    }
  };

  useEffect(() => {
    if (!showAll) return undefined;

    const onEscape = (event) => {
      if (event.key === "Escape") setShowAll(false);
    };

    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [showAll]);

  const onPointerDown = (event) => {
    if (event.pointerType !== "touch") return;
    tapRef.current = { x: event.clientX, y: event.clientY, time: Date.now() };
  };

  const onPointerUp = (event) => {
    if (event.pointerType !== "touch") return;
    const start = tapRef.current;
    tapRef.current = null;
    const flip = flipRef.current;
    const book = bookRef.current;

    if (!start || !flip || !book) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
    if (Date.now() - start.time > 250) return;

    const rect = book.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      return;
    }

    const ratio = (event.clientX - rect.left) / Math.max(1, rect.width);
    const threshold = flip.getOrientation() === "portrait" ? 0.4 : 0.5;
    const corner = event.clientY - rect.top < rect.height / 2 ? "top" : "bottom";

    if (ratio < threshold) {
      if (flip.getCurrentPageIndex() > 0) flip.flipPrev(corner);
    } else if (flip.getCurrentPageIndex() < total - 1) {
      flip.flipNext(corner);
    }
  };

  const toggleFullscreen = async () => {
    const element = bookRef.current;
    if (!element) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await element.requestFullscreen?.();
    } catch {
      /* Fullscreen can be blocked by the browser; ignore. */
    }
  };

  if (!total) return null;

  return (
    <div className="flex w-full flex-col items-center gap-6">
      {heading ? (
        <h2 className="mb-2 text-headline-sm font-display uppercase tracking-wide text-on-surface">
          {heading}
        </h2>
      ) : null}

      <div className={showAll ? "hidden" : "contents"}>
        <div
          className="flipbook-stage w-full"
          role="region"
          aria-label="Menu flipbook"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            tapRef.current = null;
          }}
        >
          <div className="flipbook-frame">
            <div
              ref={bookRef}
              className={`flipbook-book ${ready ? "is-ready" : ""}`}
            >
              {images.map((panel, index) => (
                <div
                  key={panel.key || index}
                  ref={(element) => {
                    pageRefs.current[index] = element;
                  }}
                  className="flipbook-page"
                  data-density={index === 0 || index === total - 1 ? "hard" : "soft"}
                >
                  {index < loadedUntil ? (
                    <img
                      src={panel.src}
                      srcSet={pageSrcSet(panel.src)}
                      sizes="(min-width: 1024px) 380px, 88vw"
                      width={1920}
                      height={2715}
                      alt={panel.alt || panel.tabLabel || `Menu page ${index + 1}`}
                      decoding="async"
                      draggable={false}
                    />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          {!ready ? (
            <p className="mt-4 text-center font-label text-label-caps-sm uppercase tracking-[0.18em] text-on-surface-variant">
              Loading menu…
            </p>
          ) : null}
        </div>

        <div className="flex w-full max-w-5xl flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={!canPrev}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-outline-variant text-on-surface transition-colors hover:border-on-surface disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Previous page"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M10 3L5 8l5 5" />
            </svg>
          </button>

          <p
            className="min-w-[120px] text-center font-label text-label-caps-sm uppercase tracking-[0.18em] text-on-surface-variant"
            aria-live="polite"
          >
            {label}
          </p>

          <button
            type="button"
            onClick={goNext}
            disabled={!canNext}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-outline-variant text-on-surface transition-colors hover:border-on-surface disabled:cursor-not-allowed disabled:opacity-30"
            aria-label="Next page"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 3l5 5-5 5" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="min-h-[44px] border border-outline-variant px-4 font-label text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:border-on-surface"
          >
            View all pages
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="min-h-[44px] border border-outline-variant px-4 font-label text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:border-on-surface"
          >
            Fullscreen
          </button>
        </div>
      </div>

      {showAll ? (
        <div className="w-full max-w-6xl">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="font-label text-label-caps-sm uppercase tracking-[0.18em] text-on-surface-variant">
              All pages
            </p>
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className="min-h-[44px] border border-outline-variant px-4 font-label text-label-caps-sm uppercase tracking-widest text-on-surface transition-colors hover:border-on-surface"
            >
              Back to flipbook
            </button>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((panel, index) => (
              <ZoomableImage
                key={panel.key || index}
                src={panel.src}
                alt={panel.alt || panel.tabLabel || `Menu page ${index + 1}`}
                className="h-auto w-full border border-outline-variant"
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
