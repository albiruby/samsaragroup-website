"use client";

import ZoomableImage from "@/components/ZoomableImage";
import MenuFlipbook from "@/components/MenuFlipbook";

/**
 * One page is a single image, two pages sit side by side, and three or more
 * use the custom flipbook so the menu reads like a physical book.
 */
const FLIPBOOK_MIN = 3;

export default function MenuGallery({ panels = [], heading = "MENU" }) {
  const images = panels.filter((p) => p.src);
  const total = images.length;

  if (total === 0) return null;

  if (total === 1) {
    return (
      <div className="flex flex-col items-center gap-6">
        {heading ? (
          <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
            {heading}
          </h2>
        ) : null}
        <div className="w-full max-w-3xl">
          <ZoomableImage
            src={images[0].src}
            alt={images[0].alt || heading}
            className="h-auto w-full"
          />
        </div>
      </div>
    );
  }

  if (total === 2) {
    return (
      <div className="flex flex-col items-center gap-6">
        {heading ? (
          <h2 className="mb-6 text-headline-sm font-display uppercase tracking-wide text-on-surface">
            {heading}
          </h2>
        ) : null}
        <div className="grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2">
          {images.map((panel) => (
            <ZoomableImage
              key={panel.key}
              src={panel.src}
              alt={panel.alt || panel.tabLabel || heading}
              className="h-auto w-full"
            />
          ))}
        </div>
      </div>
    );
  }

  if (total >= FLIPBOOK_MIN) {
    return <MenuFlipbook images={images} heading={heading} />;
  }

  return null;
}
