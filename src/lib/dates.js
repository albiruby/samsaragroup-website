/** Today's date in Jakarta as YYYY-MM-DD, the format Sanity stores dates in. */
export function todayInJakarta(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Splits a CMS date (YYYY-MM-DD) for display; null when it is not one. */
export function eventDateParts(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(typeof value === "string" ? value.trim() : "");
  const month = match ? MONTHS_EN[Number(match[2]) - 1] : null;
  return month ? { day: String(Number(match[3])), month, year: match[1] } : null;
}
