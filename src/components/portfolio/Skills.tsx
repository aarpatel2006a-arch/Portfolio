import { useLayoutEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Section } from "./Section";

const skillClusters = [
  {
    id: "frontend",
    label: "Frontend",
    description:
      "Modern frameworks and libraries for building responsive, performant web applications.",
    skills: [
      "React",
      "TypeScript",
      "Next.js",
      "Vite",
      "JavaScript",
      "HTML5",
      "CSS3",
    ],
  },
  {
    id: "styling",
    label: "Styling & UI",
    description:
      "Design systems, utility frameworks and component libraries for pixel-perfect implementation.",
    skills: [
      "Tailwind CSS",
      "shadcn/ui",
      "Framer Motion",
      "GSAP",
      "Responsive Design",
      "CSS Variables",
    ],
  },
  {
    id: "motion",
    label: "Motion & Interaction",
    description:
      "Cinematic scroll-driven animation and interaction systems for premium digital experiences.",
    skills: [
      "GSAP ScrollTrigger",
      "Lenis Smooth Scroll",
      "Parallax Systems",
      "Custom Cursors",
      "Clip-Path Reveals",
      "Micro-interactions",
    ],
  },
  {
    id: "tools",
    label: "Tools & Workflow",
    description:
      "Development tools, version control and deployment infrastructure.",
    skills: [
      "Git & GitHub",
      "VS Code",
      "Figma",
      "Vercel",
      "npm / Bun",
      "CI/CD",
    ],
  },
  {
    id: "design",
    label: "Design & Strategy",
    description:
      "Editorial design thinking, conversion strategy and user experience methodology.",
    skills: [
      "UI/UX Design",
      "Brand Strategy",
      "Conversion Design",
      "SEO",
      "Accessibility (WCAG)",
      "Performance Optimization",
    ],
  },
] as const;

/**
 * Premium Skills section — typographic technology ecosystem
 * with staggered clip-path reveals and magnetic hover interactions.
 */
export function Skills() {
  const clustersRef = useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();

  // Enhanced staggered reveal: category enters with clip-path mask,
  // then skill tags stagger in with a wave-like motion
  useLayoutEffect(() => {
    if (prefersReduced) return;
    const container = clustersRef.current;
    if (!container) return;

    const clusters = Array.from(container.querySelectorAll("[data-skill-cluster]")) as HTMLElement[];
    const tweens = clusters.map((cluster, ci) => {
      const label = cluster.querySelector("[data-skill-label]") as HTMLElement | null;
      const tags = cluster.querySelectorAll("[data-skill-tag]") as NodeListOf<HTMLElement>;

      return gsap.timeline({
        scrollTrigger: {
          trigger: cluster,
          start: "top 85%",
          once: true,
        },
      })
        // Cluster container reveals through clip-path
        .fromTo(cluster, { opacity: 0, clipPath: "inset(4% 0% 4% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "power4.out" }, 0)
        // Category label slides in from left with blur-to-sharp
        .fromTo(label, { x: -20, opacity: 0, filter: "blur(3px)" }, { x: 0, opacity: 1, filter: "blur(0px)", duration: 0.7, ease: "power3.out" }, 0.05)
        // Tags stagger in with subtle vertical wave
        .fromTo(tags, { y: 14, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.04, ease: "power2.out" }, 0.15);
    });

    return () => {
      for (const t of tweens) {
        t.scrollTrigger?.kill();
        t.kill();
      }
    };
  }, [prefersReduced]);

  return (
    <Section
      id="skills"
      eyebrow="Capability"
      title={
        <>
          A technology{" "}
          <span className="font-display font-normal italic text-cool">
            ecosystem.
          </span>
        </>
      }
      intro="Frontend engineering, motion design, and the tools that power premium digital experiences — presented as capability clusters, not progress bars."
    >
      <div ref={clustersRef} className="border-t border-ink/10">
        {skillClusters.map((cluster) => (
          <div
            key={cluster.id}
            data-skill-cluster
            className="grid gap-6 border-b border-ink/10 py-10 md:grid-cols-12 md:gap-8 md:py-12"
          >
            {/* Category */}
            <div className="md:col-span-4">
              <div data-skill-label>
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {cluster.label}
                </p>
              </div>
              <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-ink-muted">
                {cluster.description}
              </p>
            </div>

            {/* Skills — typographic vocabulary with hover micro-interactions */}
            <div className="md:col-span-8 md:border-l md:border-ink/10 md:pl-12">
              <ul className="flex flex-wrap gap-x-7 gap-y-3">
                {cluster.skills.map((skill) => (
                  <li
                    key={skill}
                    data-skill-tag
                    data-cursor
                    className="skill-tag link-underline cursor-default text-[14px] font-medium text-ink-soft transition-all duration-300 hover:text-foreground hover:scale-105"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
