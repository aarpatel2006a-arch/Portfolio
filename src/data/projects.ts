/**
 * ─── Projects / case studies ─────────────────────────────────────────────────
 * No verified portfolio projects exist yet, so Version 1 ships an elegant
 * "selected work being curated" state.
 *
 * The schema below is the full case-study architecture (mirrors the Convex
 * `projects` table). When a project is developed and documented, add it here
 * (or through the database) and it renders automatically.
 */

export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  year: string;
  shortDescription: string;
  // full case study (consulting-style narrative)
  businessProblem?: string;
  context?: string;
  research?: string;
  analysis?: string;
  approach?: string;
  solution?: string;
  outcome?: string;
  learnings?: string;
  tools?: string[];
  coverImage?: string;
  gallery?: string[];
  liveDemoUrl?: string;
  githubUrl?: string;
  caseStudyUrl?: string;
  featured: boolean;
  published: boolean;
};

/** Case-study categories that future projects can be tagged with. */
export const projectCategories = [
  "Business Analysis",
  "Market Research",
  "Financial Analysis",
  "Strategy",
  "Operations",
  "Research",
  "Event Management",
] as const;

/** No published projects in Version 1 — this array stays empty until a real
 *  case study is documented. */
export const projects: Project[] = [];
