import { useEffect, useState } from "react";

/**
 * Live view of a CSS media query. Used to decide whether the page should run
 * its pointer-driven experiences (the pinned horizontal record, cursor depth)
 * — those are meaningless on touch devices and would otherwise leave a
 * horizontally overflowing row with nothing able to scroll it.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
