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

function visiblePages(flip, total, showCover) {
  if (!flip) return [0];

  const index = flip.getCurrentPageIndex();
  if (flip.getOrientation() === "portrait") return [index];

  if (!showCover) {
    if (index % 2 === 1) return [index - 1, index];
    return index + 1 < total ? [index, index + 1] : [index];
  }

  if (index <= 0) return [0];
  if (index % 2 === 0) return [index];
  return index + 1 < total ? [index, index + 1] : [index];
}

const INITIAL_PAGES = 6;
const LOOKAHEAD = 6;

/** Read the ratio from the first page that is already on screen instead of
 *  downloading the full-size original just to measure it. */
function readImageSize(image) {
  const fallback = { width: 1920, height: 2715 };

  return new Promise((resolve) => {
    if (!image) {
      resolve(fallback);
      return;
    }

    const done = () =>
      resolve(
        image.naturalWidth
          ? { width: image.naturalWidth, height: image.naturalHeight }
          : fallback
      );

    if (image.complete && image.naturalWidth) {
      done();
      return;
    }

    image.addEventListener("load", done, { once: true });
    image.addEventListener("error", done, { once: true });
  });
}

/** Sanity serves resized variants from the asset URL, so the flipbook does not
 *  need to pull the full 1920px original for a 380px page. */
function pageSrcSet(src) {
  if (!src || !src.includes("cdn.sanity.io/images/")) return undefined;
  const base = src.split("?")[0];
  return `${base}?w=720&auto=format 720w, ${base}?w=1200&auto=format 1200w`;
}

export default function MenuFlipbook({ images = [], heading = "MENU" }) {
  const total = images.length;
  const showCover = total > 2;
  const firstSrc = images[0]?.src;
  const bookRef = useRef(null);
  const frameRef = useRef(null);
  const pageRefs = useRef([]);
  const flipRef = useRef(null);
  const nativeFlipRef = useRef(null);
  const stageRef = useRef(null);
  const tapRef = useRef(null);
  const dragRef = useRef(null);
  const flingRef = useRef(null);
  const slowTurnUntilRef = useRef(0);
  const suppressMouseUntilRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 1920, height: 2715 });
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

      const firstPage = pageRefs.current[0];
      const firstImage = firstPage?.querySelector("img");
      const size = await readImageSize(firstImage);
      if (disposed || !bookRef.current) return;

      const isLandscape = size.width > size.height;
      setLandscape(isLandscape);
      setImageSize(size);
      if (frameRef.current) {
        frameRef.current.style.maxWidth = isLandscape ? "1024px" : "760px";
      }

      const { PageFlip } = await import("page-flip");
      if (disposed || !bookRef.current) return;

      const pages = pageRefs.current.filter(Boolean);
      if (!pages.length) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      flip = new PageFlip(bookRef.current, {
        width: size.width,
        height: size.height,
        size: "stretch",
        // Never wider than the frame, or a 320px phone would scroll sideways.
        minWidth: Math.min(isLandscape ? 280 : 340, frameRef.current?.clientWidth || 280),
        maxWidth: isLandscape ? 512 : 760,
        minHeight: isLandscape ? 220 : 480,
        maxHeight: 1080,
        drawShadow: true,
        maxShadowOpacity: reduceMotion ? 0.3 : 0.55,
        flippingTime: reduceMotion ? 1 : 800,
        usePortrait: true,
        autoSize: true,
        showCover,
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
        const visible = visiblePages(flip, total, showCover);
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

      // StPageFlip only completes a drag once the page is pulled all the way
      // across the spine. Wrap its release handler so a quick flick ("hempas")
      // completes the turn from wherever the page was let go.
      const controller = flip.flipController;
      if (controller && typeof controller.stopMove === "function") {
        const originalStopMove = controller.stopMove.bind(controller);

        controller.stopMove = () => {
          const fling = flingRef.current;
          flingRef.current = null;

          if (fling && fling.until > performance.now() && controller.calc) {
            const position = controller.calc.getPosition();
            const bounds = controller.getBoundsRect();
            const y = controller.calc.getCorner() === "bottom" ? bounds.height : 0;

            // The calculation keeps the turn direction from the grab point, so
            // animating to -pageWidth always finishes the intended page turn.
            // A flick already threw the page partway, so give the remaining
            // travel a slower, settled page-turn instead of a short snap.
            slowTurnUntilRef.current = performance.now() + 120;
            controller.animateFlippingTo(position, { x: -bounds.pageWidth, y }, true);
            return;
          }

          originalStopMove();
        };
      }

      // The engine moves the corner linearly. Resample its frames with a
      // gentle ease-in-out so the page starts and settles like paper instead
      // of snapping at both ends.
      const render = flip.getRender?.();
      if (render && typeof render.startAnimation === "function") {
        const originalStartAnimation = render.startAnimation.bind(render);

        render.startAnimation = (frames, duration, onAnimateEnd) => {
          const slowTurn = slowTurnUntilRef.current >= performance.now();
          slowTurnUntilRef.current = 0;

          const playDuration =
            slowTurn && !reduceMotion ? Math.max(duration, 1200) : duration;

          const last = frames.length - 1;

          if (last < 2) {
            originalStartAnimation(frames, playDuration, onAnimateEnd);
            return;
          }

          const eased = frames.map((_, index) => {
            const t = index / last;
            const easedT =
              t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            return frames[Math.min(last, Math.round(easedT * last))];
          });

          originalStartAnimation(eased, playDuration, onAnimateEnd);
        };
      }

      // Keep our own buttons and taps at the normal speed, but make any page
      // turn started by the engine's own swipe gesture use the slow flick
      // timing too.
      const nativeNext = flip.flipNext.bind(flip);
      const nativePrev = flip.flipPrev.bind(flip);
      nativeFlipRef.current = { next: nativeNext, prev: nativePrev };

      flip.flipNext = (corner) => {
        slowTurnUntilRef.current = performance.now() + 200;
        nativeNext(corner);
      };
      flip.flipPrev = (corner) => {
        slowTurnUntilRef.current = performance.now() + 200;
        nativePrev(corner);
      };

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
      nativeFlipRef.current = null;
      if (flip) flip.destroy?.();
    };
  }, [total, firstSrc, showCover]);

  const goNext = useCallback(() => {
    if (nativeFlipRef.current && canNext) nativeFlipRef.current.next("top");
  }, [canNext]);

  const goPrev = useCallback(() => {
    if (nativeFlipRef.current && canPrev) nativeFlipRef.current.prev("top");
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

  useEffect(() => {
    let frame = 0;

    const onFullscreenChange = () => {
      // Wait for the browser to restore the normal layout, then make the
      // engine remeasure so the book does not keep its fullscreen size.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          flipRef.current?.update?.();
        });
      });
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    // A tap on a touch screen also produces compatibility mouse events. The
    // engine listens to both, which made one tap turn two pages. Swallow the
    // mouse clones for a moment after every touch on the book.
    const blockSyntheticMouse = (event) => {
      if (performance.now() > suppressMouseUntilRef.current) return;

      const stage = stageRef.current;
      const target = event.target;
      if (!stage || !(target instanceof Node) || !stage.contains(target)) return;

      event.stopPropagation();
      event.preventDefault();
    };

    const events = ["mousedown", "mouseup", "click"];
    events.forEach((type) => window.addEventListener(type, blockSyntheticMouse, true));

    return () => {
      events.forEach((type) => window.removeEventListener(type, blockSyntheticMouse, true));
    };
  }, []);

  const onPointerDown = (event) => {
    if (event.pointerType === "touch") {
      tapRef.current = { x: event.clientX, y: event.clientY, time: Date.now() };
      suppressMouseUntilRef.current = performance.now() + 900;
    }

    const rect = bookRef.current?.getBoundingClientRect();
    const orientation = flipRef.current?.getOrientation();
    const threshold = orientation === "portrait" ? 0.4 : 0.5;

    dragRef.current = {
      startX: event.clientX,
      startedOnRight: rect
        ? (event.clientX - rect.left) / Math.max(1, rect.width) >= threshold
        : true,
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      vx: 0,
    };
  };

  const onPointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag) return;

    const now = performance.now();
    const dt = now - drag.time;
    if (dt < 4) return;

    const dx = event.clientX - drag.x;
    drag.vx = dx / dt;
    drag.x = event.clientX;
    drag.y = event.clientY;
    drag.time = now;

    const total = event.clientX - drag.startX;
    const completing = drag.startedOnRight ? drag.vx < 0 : drag.vx > 0;

    if (Math.abs(drag.vx) > 0.55 && Math.abs(total) > 12 && completing) {
      flingRef.current = { until: now + 200 };
      slowTurnUntilRef.current = now + 300;
    } else {
      flingRef.current = null;
      slowTurnUntilRef.current = 0;
    }
  };

  const onPointerUp = (event) => {
    const drag = dragRef.current;
    dragRef.current = null;

    if (drag) {
      const now = performance.now();
      const total = event.clientX - drag.startX;
      const completing = drag.startedOnRight ? drag.vx < 0 : drag.vx > 0;
      const isFlick =
        now - drag.time < 90 &&
        Math.abs(drag.vx) > 0.55 &&
        Math.abs(total) > 12 &&
        completing;

      if (isFlick) {
        flingRef.current = { until: now + 200 };
        slowTurnUntilRef.current = now + 300;
      } else {
        flingRef.current = null;
        slowTurnUntilRef.current = 0;
      }
    }

    if (event.pointerType !== "touch") return;
    suppressMouseUntilRef.current = performance.now() + 900;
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
    const native = nativeFlipRef.current;

    if (!native) return;

    if (ratio < threshold) {
      if (flip.getCurrentPageIndex() > 0) native.prev(corner);
    } else if (flip.getCurrentPageIndex() < total - 1) {
      native.next(corner);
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
          ref={stageRef}
          className="flipbook-stage w-full"
          role="region"
          aria-label="Menu flipbook"
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            tapRef.current = null;
            dragRef.current = null;
            flingRef.current = null;
            slowTurnUntilRef.current = 0;
          }}
        >
          <div
            ref={frameRef}
            className={`flipbook-frame ${landscape ? "is-landscape" : ""}`}
          >
            <div
              ref={bookRef}
              className="flipbook-book"
            >
              {images.map((panel, index) => (
                <div
                  key={panel.key || index}
                  ref={(element) => {
                    pageRefs.current[index] = element;
                  }}
                  className="flipbook-page"
                  data-density={
                    index === total - 1 || (showCover && index === 0) ? "hard" : "soft"
                  }
                >
                  {index < loadedUntil ? (
                    <img
                      src={panel.src}
                      srcSet={pageSrcSet(panel.src)}
                      sizes={
                        landscape
                          ? "(min-width: 1024px) 512px, 88vw"
                          : "(min-width: 1024px) 380px, 88vw"
                      }
                      width={imageSize.width}
                      height={imageSize.height}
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
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full border border-outline-variant"
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
