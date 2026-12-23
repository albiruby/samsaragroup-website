/** Colours taken from each brand's own material and toned down. The site stays
 * neutral: a colour shows only on the brand being pointed at or visited. The Studio field wins over these. */
const BRAND_COLORS = {
  samsara: "#8f4a2b", // the terracotta doors and floor
  svarga: "#8a2e27", // the red of its menu
  acasa: "#1d4a58", // the cottages at dusk
  outpace: "#75551f", // the warm timber room
  grove: "#0a4d2b", // the green of its menu and Instagram
};

const DEFAULT_COLOR = "#6d5b4c";
const MIN_CONTRAST = 4.5;

function luminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastWithWhite(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 1.05 / (luminance(rgb) + 0.05);
}

/**
 * The brand's colour as #rrggbb. White text always sits on it, so a colour that
 * is too light is darkened until that text is readable.
 */
export function brandColor(slug, custom) {
  const typed = typeof custom === "string" ? custom.trim().toLowerCase() : "";
  let hex = /^#[0-9a-f]{6}$/.test(typed)
    ? typed
    : Object.hasOwn(BRAND_COLORS, slug)
      ? BRAND_COLORS[slug]
      : DEFAULT_COLOR;
  while (contrastWithWhite(hex) < MIN_CONTRAST) {
    hex = `#${[1, 3, 5]
      .map((i) => Math.floor(parseInt(hex.slice(i, i + 2), 16) * 0.94).toString(16).padStart(2, "0"))
      .join("")}`;
  }
  return hex;
}
