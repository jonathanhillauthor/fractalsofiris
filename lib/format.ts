// Dates shown on the site, e.g. "7 Dec 2026, 14:05". Fixed to UK time so the
// server and the browser always agree.
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/London",
});

export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso));
}
