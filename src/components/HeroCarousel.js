"use client";

import { useState, useEffect, useCallback } from "react";

const WIDTHS = [480, 640, 960, 1280, 1600];

function srcSetFor(src) {
  if (!/[?&]w=\d+/.test(src)) return undefined;
  return WIDTHS.map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`).join(", ");
}

/**
 * Slides may be a URL string (the per-brand fallback config) or an object with
 * `src` and `alt` (CMS gallery items). Fallback strings are decorative in
 * context, so they get an empty alt instead of a generic "Brand 1".
 */
export default function HeroCarousel({ images, interval = 8000, aspect = "aspect-[4/3] md:aspect-[21/9]" }) {
  const items = (images || []).map((image) =>
    typeof image === "string" ? { src: image, alt: "" } : image
  );
  const [current, setCurrent] = useState(0);

  const prev = useCallback(() => {
    setCurrent((c) => (c === 0 ? items.length - 1 : c - 1));
  }, [items.length]);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((p) => (p + 1) % items.length);
    }, interval);
    return () => clearInterval(timer);
  }, [items.length, interval]);

  if (!items.length) return null;

  const shouldRender = (i) => i === current || i === (current + 1) % items.length;

  return (
    <div
      className={`relative w-full ${aspect} overflow-hidden bg-surface-container-low group`}
      data-cursor="NEXT"
      onClick={() => next()}
    >
      {items.map((item, i) => (
        <div
          key={`${item.src}-${i}`}
          className="absolute inset-0 transition-opacity duration-800 ease-in-out"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          {shouldRender(i) && (
            <img
              src={item.src}
              srcSet={srcSetFor(item.src)}
              sizes="100vw"
              alt={item.alt ?? ""}
              loading={i === current ? "eager" : "lazy"}
              fetchPriority={i === current ? "high" : "low"}
              decoding="async"
              className="h-full w-full object-cover"
            />
          )}
        </div>
      ))}

      {items.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-primary text-on-primary opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-colors"
            aria-label="Previous image"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 2L4 7l5 5" /></svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-primary text-on-primary opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-colors"
            aria-label="Next image"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 2l5 5-5 5" /></svg>
          </button>
          <div className="absolute bottom-2 inset-x-0 flex flex-wrap items-center justify-center">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrent(i);
                }}
                className="w-6 h-6 flex items-center justify-center"
                aria-label={`Go to image ${i + 1}`}
                aria-current={i === current}
              >
                <span
                  className={`w-2 h-2 rounded-full transition-colors ${i === current ? "bg-white" : "bg-white/40"}`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
