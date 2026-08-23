/**
 * ─── Services — What I Build ─────────────────────────────────────────────────
 * Capabilities derived from verified skills and professional experience.
 * No fake claims — each service maps to real demonstrated capability.
 */

export type Service = {
  id: string;
  title: string;
  category: string;
  description: string;
  capabilities: string[];
};

export const services: Service[] = [
  {
    id: "websites",
    title: "Websites",
    category: "Development",
    description:
      "Full-stack websites built with modern frameworks, clean architecture, and production-ready deployment — from landing pages to multi-section platforms.",
    capabilities: [
      "React & TypeScript",
      "Next.js / Vite",
      "Responsive Design",
      "SEO Optimization",
      "Performance Tuning",
    ],
  },
  {
    id: "landing-pages",
    title: "Landing Pages",
    category: "Design & Development",
    description:
      "High-conversion landing pages that combine editorial design with precise frontend implementation — built to capture attention and drive action.",
    capabilities: [
      "Conversion-Focused Layout",
      "Motion Design",
      "A/B Ready",
      "Mobile-First",
      "Analytics Integration",
    ],
  },
  {
    id: "portfolios",
    title: "Portfolios",
    category: "Experience Design",
    description:
      "Premium portfolio experiences that communicate professional capability through cinematic motion, editorial typography, and scroll-driven storytelling.",
    capabilities: [
      "Scroll Storytelling",
      "GSAP Animation",
      "Custom Interactions",
      "CMS Integration",
      "Brand Identity",
    ],
  },
  {
    id: "business-websites",
    title: "Business Websites",
    category: "Strategy & Build",
    description:
      "Professional business websites that establish credibility, communicate value propositions clearly, and support business objectives with strategic design decisions.",
    capabilities: [
      "Brand Strategy",
      "Content Architecture",
      "Contact Integration",
      "Analytics Dashboard",
      "Growth-Focused Design",
    ],
  },
  {
    id: "ui-implementation",
    title: "UI Implementation",
    category: "Frontend Engineering",
    description:
      "Pixel-perfect frontend implementation from design files — translating Figma, Sketch, or conceptual briefs into production-quality code with attention to every micro-interaction.",
    capabilities: [
      "Design-to-Code",
      "Component Systems",
      "Animation Libraries",
      "Accessibility (WCAG)",
      "Cross-Browser Support",
    ],
  },
  {
    id: "interactive-experiences",
    title: "Interactive Experiences",
    category: "Creative Development",
    description:
      "Award-level interactive web experiences — scroll-driven narratives, animated data visualizations, cursor-driven interactions, and immersive digital storytelling.",
    capabilities: [
      "GSAP / ScrollTrigger",
      "Custom Cursors",
      "Parallax Systems",
      "Motion Choreography",
      "Performance Optimization",
    ],
  },
];
