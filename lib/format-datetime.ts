/** India wall-clock for order timestamps (avoids UTC display on Vercel SSR). */
export const INDIA_TIME_ZONE = "Asia/Kolkata";

export function formatIndiaDateTime(iso: string | null | undefined) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    timeZone: INDIA_TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  });
}