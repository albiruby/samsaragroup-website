/** Styles an editor can pick for a brand menu in Sanity. */
export const MENU_STYLES = ["auto", "flipbook", "grid", "pager"];

/**
 * Resolve the CMS menu style plus the number of uploaded pages into the
 * concrete layout the gallery renders. Unknown or missing values behave like
 * the original automatic layout so old documents keep working.
 */
export function resolveMenuMode(style, total) {
  if (!Number.isFinite(total) || total <= 0) return "empty";
  if (total === 1) return "single";

  const selected = MENU_STYLES.includes(style) ? style : "auto";

  if (selected === "grid") return "grid";
  if (selected === "pager") return "pager";
  if (selected === "flipbook") return "flipbook";

  return total === 2 ? "pair" : "flipbook";
}
