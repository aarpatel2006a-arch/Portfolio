import { useEffect } from "react";

/**
 * Updates the document title + meta description for the current page.
 * Fallbacks keep the index.html defaults when only one value is given.
 */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    if (title) document.title = title;
    if (description) {
      document
        .querySelector('meta[name="description"]')
        ?.setAttribute("content", description);
      document
        .querySelector('meta[property="og:description"]')
        ?.setAttribute("content", description);
      document
        .querySelector('meta[name="twitter:description"]')
        ?.setAttribute("content", description);
    }
  }, [title, description]);
}
