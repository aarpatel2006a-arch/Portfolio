/**
 * The Convex deployment URL (VITE_CONVEX_URL, e.g. https://xxx.convex.cloud)
 * serves the realtime sync client. HTTP actions run on the matching
 * https://xxx.convex.site host — derive it instead of hard-coding.
 */
export function getConvexSiteUrl(): string {
  const url = import.meta.env.VITE_CONVEX_URL as string | undefined;
  if (!url) return "";
  return url.replace(/\.cloud(\/|$)/, ".site$1");
}
