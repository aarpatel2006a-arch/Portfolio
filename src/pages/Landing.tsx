import { useState } from "react";
import { site } from "@/data/personal";
import { usePageMeta } from "@/hooks/use-page-meta";
import { AmbientBackground } from "@/components/portfolio/AmbientBackground";
import { SmoothScroll } from "@/components/portfolio/SmoothScroll";
import { CustomCursor } from "@/components/portfolio/CustomCursor";
import { Preloader } from "@/components/portfolio/Preloader";
import { Navigation } from "@/components/portfolio/Navigation";
import { ScrollProgress } from "@/components/portfolio/ScrollProgress";
import { Hero } from "@/components/portfolio/Hero";
import { About } from "@/components/portfolio/About";
import { HowIThink } from "@/components/portfolio/HowIThink";
import { Marquee } from "@/components/portfolio/Marquee";
import { Education } from "@/components/portfolio/Education";
import { Experience } from "@/components/portfolio/Experience";
import { Skills } from "@/components/portfolio/Skills";
import { Credentials } from "@/components/portfolio/Credentials";
import { SelectedWork } from "@/components/portfolio/SelectedWork";
import { Statistics } from "@/components/portfolio/Statistics";
import { ResumeSection } from "@/components/portfolio/ResumeSection";
import { Contact } from "@/components/portfolio/Contact";
import { Footer } from "@/components/portfolio/Footer";
import { SceneCanvas } from "@/components/three/SceneCanvas";

/**
 * Aaryan Patel — premium finance & business professional digital experience.
 * Narrative: Introduction → Journey → Experience → Capability → Trust → Connection
 */
export default function Landing() {
  const [preloaderDone, setPreloaderDone] = useState(
    () =>
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("ap-intro-played") === "1",
  );
  usePageMeta(site.title, site.description);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* skip link for keyboard users */}
      <a
        href="#main"
        className="sr-only z-[80] rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {!preloaderDone && (
        <Preloader
          onDone={() => {
            try {
              window.sessionStorage.setItem("ap-intro-played", "1");
            } catch {
              /* storage unavailable — preloader simply replays next visit */
            }
            setPreloaderDone(true);
          }}
        />
      )}

      {/* 3D background layer — behind all HTML content */}
      <SceneCanvas />
      <AmbientBackground />
      <SmoothScroll />
      <CustomCursor />
      <ScrollProgress />
      <Navigation ready={preloaderDone} />

      <main id="main">
        {/* ACT 01 — Introduction */}
        <Hero ready={preloaderDone} />

        {/* ACT 02 — Professional Narrative */}
        <About />

        {/* editorial break — oversized marquee (motion layer only) */}
        <Marquee />

        {/* ACT 03 — Analytical Thinking */}
        <HowIThink />

        {/* ACT 04 — Academic Foundation */}
        <Education />

        {/* ACT 05 — Experience */}
        <Experience />

        {/* ACT 06 — Capability */}
        <Skills />

        {/* ACT 07 — Selected Work */}
        <SelectedWork />

        {/* ACT 08 — Trust */}
        <Credentials />
        <Statistics />

        {/* ACT 09 — Resume */}
        <ResumeSection />

        {/* ACT 10 — Connection */}
        <Contact />
      </main>

      <Footer />
    </div>
  );
}
