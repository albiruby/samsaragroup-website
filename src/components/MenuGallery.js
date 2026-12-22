"use client";

import { useCallback, useState } from "react";
import ZoomableImage from "@/components/ZoomableImage";
import MenuFlipbook from "@/components/MenuFlipbook";
import { resolveMenuMode } from "@/lib/menu-style";

/**
 * A brand menu has one source in Sanity (`menuPanels`) and four possible
 * presentations. The `variant` comes from the brand's "Menu Style" field;
 * "auto" is the flipbook for two or more pages and a single image for one.
 */

function MenuHeading({ heading }) {
  if (!heading) return null;

  return (
    <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
      {heading}
    </h2>
  );
}

function MenuSingle({ panel, heading }) {
  return (
    <div className="flex flex-col items-center gap-6">
      <MenuHeading heading={heading} />
      <div className="w-full max-w-3xl">
        <ZoomableImage
          src={panel.src}
          alt={panel.alt || heading}
          sizes="(min-width: 816px) 768px, 100vw"
          className="h-auto w-full"
        />
      </div>
    </div>
  );
}

function MenuGrid({ images, heading, wide = false }) {
  const columns = wide ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2";
  const width = wide ? "max-w-6xl" : "max-w-5xl";

  return (
    <div className="flex flex-col items-center gap-6">
      <MenuHeading heading={heading} />
      <div className={`grid w-full ${width} grid-cols-1 gap-6 ${columns}`}>
        {images.map((panel, index) => (
          <ZoomableImage
            key={panel.key || index}
            src={panel.src}
            alt={panel.alt || panel.tabLabel || `Menu page ${index + 1}`}
            sizes={
              wide
                ? "(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"
                : "(min-width: 1072px) 500px, (min-width: 640px) 50vw, 100vw"
            }
            className="h-auto w-full border border-outline-variant"
          />
        ))}
      </div>
    </div>
  );
}

function MenuPager({ images, heading }) {
  const total = images.length;
  const [current, setCurrent] = useState(1);

  const prev = useCallback(() => setCurrent((page) => Math.max(1, page - 1)), []);
  const next = useCallback(
    () => setCurrent((page) => Math.min(total, page + 1)),
    [total]
  );

  const onKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    }
  };

  const index = Math.min(current, total);
  const active = images[index - 1] || images[0];

  return (
    <div
      className="menu-pager flex w-full flex-col items-center gap-6"
      role="region"
      aria-label="Menu pager"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <MenuHeading heading={heading} />
      <div className="relative w-full max-w-3xl overflow-hidden border border-outline-variant">
        <ZoomableImage
          key={active.key || index}
          src={active.src}
          alt={active.alt || active.tabLabel || `Menu page ${index}`}
          sizes="(min-width: 816px) 768px, 100vw"
          className="h-auto w-full"
        />

        <button
          type="button"
          onClick={prev}
          disabled={index === 1}
          className="absolute left-3 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-outline-variant bg-surface text-on-surface transition-colors hover:border-on-surface disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Previous page"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>

        <button
          type="button"
          onClick={next}
          disabled={index === total}
          className="absolute right-3 top-1/2 inline-flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center border border-outline-variant bg-surface text-on-surface transition-colors hover:border-on-surface disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Next page"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </div>

      <p
        className="min-w-[120px] text-center font-label text-label-caps-sm uppercase tracking-[0.18em] text-on-surface-variant"
        aria-live="polite"
      >
        {index} / {total}
      </p>
    </div>
  );
}

export default function MenuGallery({ panels = [], heading = "MENU", variant = "auto" }) {
  const images = panels.filter((panel) => panel.src);
  const total = images.length;
  const mode = resolveMenuMode(variant, total);

  if (mode === "empty") return null;
  if (mode === "single") return <MenuSingle panel={images[0]} heading={heading} />;
  if (mode === "grid") {
    return <MenuGrid images={images} heading={heading} wide={total > 2} />;
  }
  if (mode === "pager") return <MenuPager images={images} heading={heading} />;

  return <MenuFlipbook images={images} heading={heading} />;
}
