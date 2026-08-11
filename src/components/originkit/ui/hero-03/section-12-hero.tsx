// Delivered by Originkit · adapted for Aaryan Patel
"use client";

import { HeroContent } from "@/components/originkit/ui/hero-03/hero-content";
import { PerspectiveBackground } from "@/components/originkit/ui/hero-03/perspective-background";
import { scrollToSection } from "@/lib/scroll";

export const Section12Hero = () => {
  const handleWork = () => {
    scrollToSection("#work");
  };

  const handleResume = () => {
    window.location.href = "/resume";
  };

  return (
    <section
      id="home"
      aria-label="Aaryan Patel — introduction"
      className="relative isolate w-full overflow-hidden bg-[#fffbe1]"
    >
      <div className="relative mx-auto flex h-screen w-full max-w-[1600px] flex-col wide-lg:max-w-none">
        <PerspectiveBackground />

        <div className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center px-4 pb-12 pt-6 ipad:px-12 desktop-sm:px-6 desktop-sm:pb-20 desktop-sm:pt-6">
          <HeroContent onWork={handleWork} onResume={handleResume} />
        </div>
      </div>

      {/* Soft fade into the page background so the hero eases into About */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-b from-transparent to-[#fbf6e9] sm:h-28"
      />
    </section>
  );
};
