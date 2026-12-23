/**
 * Returns the CMS string when it has content, otherwise the fallback.
 *
 * Every page keeps a hardcoded fallback so a CMS outage never leaves a gap.
 * Keeping the rule in one place stops the two call sites from drifting.
 */
export function pick(value, fallback) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

/**
 * Sentence case for text typed in capitals in the Studio ("MORE ABOUT US" becomes
 * "More about us"). Text that already mixes cases is left as the editor wrote it.
 */
export function sentenceCase(text) {
  if (!text || text !== text.toUpperCase()) return text;
  return text.toLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu, (match) => match.toUpperCase());
}
