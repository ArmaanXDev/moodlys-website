import { getCanonicalSiteOrigin } from "@/lib/middleware/canonical-host";

/** OAuth redirects must use www in production, not the request host (e.g. vercel.app). */
export function resolveAuthOrigin(requestOrigin: string) {
  if (process.env.VERCEL_ENV === "production") {
    return getCanonicalSiteOrigin();
  }
  return requestOrigin;
}
