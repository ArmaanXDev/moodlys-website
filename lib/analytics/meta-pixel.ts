/** MOODLYS Meta dataset / pixel — override with NEXT_PUBLIC_META_PIXEL_ID; set to false to disable. */
const DEFAULT_META_PIXEL_ID = "1820057359226768";

export function resolveMetaPixelId() {
  const raw = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (raw === "false") return "";
  return raw?.trim() || DEFAULT_META_PIXEL_ID;
}