/** Today's date in Jakarta as YYYY-MM-DD, the format Sanity stores dates in. */
export function todayInJakarta(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
