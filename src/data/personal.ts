/**
 * ─── Personal brand data ─────────────────────────────────────────────────────
 * Single source of truth for identity, contact and positioning.
 * Everything else in the app reads from here — never hard-code personal
 * information inside components.
 *
 * IMPORTANT: Only verified information is included. Do not add unverified
 * claims (clients, awards, metrics, social profiles, etc.).
 */

export const site = {
  name: "Aaryan Patel",
  firstName: "Aaryan",
  lastName: "Patel",
  monogram: "AP",
  role: "Freelance Web Developer",
  positioning: "Premium Digital Experiences • Web Development • UI/UX",
  eyebrow: "DEVELOPMENT • DESIGN • EXPERIENCE",
  // Used for canonical URLs / sitemap / structured data. Replace with the
  // real production domain before launch (see README "Deployment").
  siteUrl: "https://aaryanpatel.vercel.app",
  tagline: "DESIGNED FOR BETTER DIGITAL EXPERIENCES.",
  title: "Aaryan Patel — Freelance Web Developer | Premium Digital Experiences",
  description:
    "Aaryan Patel is a freelance web developer creating premium digital experiences — specializing in website development, frontend engineering, UI/UX implementation, interactive portfolios, and modern responsive websites.",
} as const;

/**
 * Your preferred ATS-friendly resume PDF, served from public/.
 * Drop the file at `public/Aaryan-Patel-Resume.pdf` and every
 * "Download PDF" action across the site will serve this exact file
 * instead of the browser print of the generated /resume page.
 */
export const resume = {
  file: "/Aaryan-Patel-Resume.pdf",
  fileName: "Aaryan Patel Resume.pdf",
} as const;

export const contact = {
  location: "Goharganj Tehsil, Madhya Pradesh, India",
  email: "aarpatel2006a@gmail.com",
  phone: "+91-9755480181",
  phoneHref: "tel:+919755480181",
  linkedinLabel: "linkedin.com/in/aaryan-patel-709317332",
  linkedinUrl: "https://www.linkedin.com/in/aaryan-patel-709317332/",
} as const;

/** Rotating hero titles (order matters — loops top to bottom). */
export const rotatingTitles = [
  "Freelance Web Developer",
  "UI/UX Implementation",
  "Premium Digital Experiences",
  "Frontend Developer",
  "Interactive Websites",
] as const;

/** Verified, defensible statistics only. */
export const verifiedStats = [
  {
    value: "6",
    label: "Major university events coordinated",
    detail: "Startup Conclave · Creators Award · HR Summit · Advisory Meet · National Conference",
  },
  {
    value: "5",
    label: "Programs · simulations · credentials",
    detail: "McKinsey.org · Goldman Sachs · Siemens Mobility · SAP",
  },
  {
    value: "7.52",
    label: "GPA / 10.0",
    detail: "BBA – Banking & Financial Support Services, SAGE University",
  },
] as const;

/** Verified professional summary (condensed for the hero). */
export const heroSummary =
  "A web developer who creates premium digital experiences — combining sharp frontend development with editorial design sensibility to build websites that convert, communicate, and captivate.";

export const interests = [
  "Website Development",
  "Frontend Development",
  "UI/UX Implementation",
  "Interactive Experiences",
  "Portfolio Websites",
] as const;
