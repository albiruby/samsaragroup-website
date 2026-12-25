"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const WIDTHS = [480, 640, 960, 1280, 1600];
const SWIPE_DISTANCE = 40;

function srcSetFor(src) {
  if (!/[?&]w=\d+/.test(src)) return undefined;
  return WIDTHS.map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`).join(", ");
}

/**
 * The photo header of a brand page: the gallery fills it and the photo fades into
 * the brand's colour (`color`, #rrggbb) behind the text passed as `children`.
 *
 * Slides may be a URL string (the per-brand fallback config) or an object with
 * `src` and `alt` (CMS gallery items). Fallback strings are decorative in
 * context, so they get an empty alt instead of a generic "Brand 1".
 */
export default function HeroCarousel({ images, color, interval = 8000, children }) {
  const items = (images || []).map((image) =>
    typeof image === "string" ? { src: image, alt: "" } : image
  );
  const count = items.length;
  // The outgoing photo stays underneath until the new one has faded in.
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: null });
  const touch = useRef(null);

  const goTo = useCallback((pick) => {
    setSlide((slide) => {
      const next = (pick(slide.current) + count) % count;
      return next === slide.current ? slide : { current: next, previous: slide.current };
    });
  }, [count]);

  // Depends on `current`, so a photo picked by hand also gets its full time.
  useEffect(() => {
    if (count <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => goTo((c) => c + 1), interval);
    return () => clearTimeout(timer);
  }, [count, current, interval, goTo]);

  if (!count) return null;

  const many = count > 1;
  const shouldRender = (i) => i === current || i === previous || i === (current + 1) % count;

  const onTouchStart = (e) => {
    const point = e.touches.length === 1 ? e.touches[0] : null;
    touch.current = point ? { x: point.clientX, y: point.clientY } : null;
  };
  const onTouchEnd = (e) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) < Math.abs(dy)) return;
    goTo((c) => c + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      className="relative flex min-h-[560px] w-full touch-pan-y flex-col justify-end overflow-hidden md:min-h-[600px] xl:min-h-[680px]"
      style={{ backgroundColor: color }}
      {...(many
        ? { "data-cursor": "NEXT", onClick: () => goTo((c) => c + 1), onTouchStart, onTouchEnd }
        : {})}
    >
      {items.map((item, i) => (
        <div
          key={`${item.src}-${i}`}
          aria-hidden={i !== current}
          className="absolute inset-0 transition-opacity duration-800 ease-in-out motion-reduce:transition-none"
          style={{ opacity: i === current || i === previous ? 1 : 0, zIndex: i === current ? 1 : 0 }}
        >
          {shouldRender(i) && (
            <img
              src={item.src}
              srcSet={srcSetFor(item.src)}
              sizes="(max-width: 767px) 140vw, 100vw"
              alt={item.alt ?? ""}
              loading={i === current ? "eager" : "lazy"}
              fetchPriority={i === current ? "high" : "low"}
              decoding="async"
              className="h-full w-full object-cover"
            />
          )}
        </div>
      ))}

      <div className="relative z-[2] text-white">
        {/* Follows the height of the text, so a long title stays readable too. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-36 bottom-0"
          style={{
            background: `linear-gradient(to top, ${color}f5 0, ${color}d4 calc(100% - 144px), ${color}00 100%)`,
          }}
        />
        <div className="relative mx-auto flex w-full max-w-[1920px] flex-col gap-5 px-6 pb-6 md:flex-row md:items-end md:justify-between md:gap-10 lg:px-10 lg:pb-10">
          <div className="min-w-0">{children}</div>
          {many ? (
            <div className="-mx-2 flex flex-wrap items-center md:max-w-[50%] md:shrink-0 md:justify-end">
              {items.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goTo(() => i);
                  }}
                  className="flex h-6 w-6 items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                  aria-label={`Go to image ${i + 1}`}
                  aria-current={i === current}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors ${i === current ? "bg-white" : "bg-white/50"}`}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
