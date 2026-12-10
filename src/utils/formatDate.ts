/* Formats a date string as e.g. "December 11, 2026" */
export function formatDate(date: string) {
  return new Date(date).toLocaleString("en-us", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
