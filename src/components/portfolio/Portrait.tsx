import { useState } from "react";
import { site } from "@/data/personal";
import { cn } from "@/lib/utils";

/**
 * Brand portrait: renders the real photo (public/portrait.png) the moment the
 * file exists in the project, and falls back to the monogram until then.
 * The photo is served as a static asset from the public root, so it works in
 * dev and in the production build without any bundler involvement.
 * Used in every place the brand mark appears — nav, footer, preloader, auth,
 * 404 and the hero card — so dropping the photo into public/ updates the
 * whole site at once.
 */
export function Portrait({
  className,
  alt = `Portrait of ${site.name}`,
}: {
  className?: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <img
        src="/portrait-256.png"
        alt={alt}
        loading="eager"
        onError={() => setFailed(true)}
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <span className={cn("font-display italic text-primary", className)}>
      {site.monogram}
    </span>
  );
}
