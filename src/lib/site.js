export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://samsaragroup.vercel.app"
).replace(/\/+$/, "");

export function siteUrl(path = "") {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** Brand slugs are path segments, never authority or protocol-relative values. */
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeSlug(value) {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

/**
 * Removes arrows and emoji from a CMS label. iPhones draw characters such as
 * "\u2197" as a coloured emoji box, whatever font the page uses.
 */
export function plainLabel(value) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u2190-\u21ff\u25a0-\u27bf\u2b00-\u2bff\u200d\u20e3\ufe0e\ufe0f]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function safeUrl(value) {
  if (typeof value !== "string" || value.trim() === "") return null;
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:" ? value : null;
  } catch {
    return null;
  }
}

const DEFAULT_OG_IMAGE = {
  url: "/og-default.png",
  width: 1200,
  height: 630,
  alt: "Samsara Group",
};

export function ogImages(image, alt = "Samsara Group") {
  const url = safeUrl(image);
  if (!url) return [{ ...DEFAULT_OG_IMAGE, url: siteUrl(DEFAULT_OG_IMAGE.url) }];
  // Sanity keeps `.webp` in the path even when it re-encodes to JPEG; the
  // requested format lives in `fm=`. Reject only URLs that will really be
  // served as WebP, because social crawlers cannot render it.
  const requestedJpeg = /[?&]fm=(jpe?g|png)(&|$)/i.test(url);
  if (/\.webp($|\?)/i.test(url) && !requestedJpeg) {
    return [{ ...DEFAULT_OG_IMAGE, url: siteUrl(DEFAULT_OG_IMAGE.url) }];
  }
  return [{ url, width: 1200, height: 630, alt }];
}

const SITE_NAME = "Samsara Group";
const SITE_LOCALE = "en_US";
const SITE_LOCALE_ALT = "id_ID";

/**
 * Fallback text for the action buttons on a brand page.
 *
 * Mirrors CTA_LABELS in the Studio schema. Editors are told they can leave
 * `label` empty to get the default, so the website has to supply it -- an
 * empty label renders a button holding nothing but an arrow.
 */
const CTA_LABELS = {
  reservation: "RESERVATION",
  roomrate: "ROOM RATE",
  instagram: "INSTAGRAM",
};

export function ctaLabel(cta) {
  if (!cta) return "LINK";
  const custom = typeof cta.label === "string" ? cta.label.trim() : "";
  if (custom) return custom;
  return CTA_LABELS[cta.kind] || "LINK";
}

/**
 * Builds a complete openGraph object.
 *
 * Next.js replaces a nested openGraph object rather than merging it with the
 * root layout, so any page that declares openGraph without a helper like this
 * silently drops siteName, locale and type. Pages must call this instead of
 * hand-writing openGraph.
 */
export function openGraphFor({ path = "/", title, description, image, type = "website", alt } = {}) {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    // The homepage is served at both "/" and the bare origin, so canonicalise
    // on the bare origin to avoid splitting ranking signals between the two.
    url: path === "/" ? SITE_URL : siteUrl(path),
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    localeAlternate: [SITE_LOCALE_ALT],
    type,
    images: ogImages(image, alt || title),
  };
}