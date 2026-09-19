/**
 * Reachability check for files served out of `public/`.
 *
 * Module-level cache so repeated callers (the credential gallery and the
 * case-study tiles reference the same certificate files) never re-hit the
 * network, and so a missing file degrades to a designed fallback instead of
 * a broken-image icon.
 */
const fileStatusCache = new Map<string, Promise<boolean>>();

export function fileExists(url: string): Promise<boolean> {
  let cached = fileStatusCache.get(url);
  if (!cached) {
    cached = fetch(url, { method: "HEAD" })
      .then((res) => res.ok)
      .catch(() => false);
    fileStatusCache.set(url, cached);
  }
  return cached;
}
