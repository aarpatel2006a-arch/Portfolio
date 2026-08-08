/**
 * ─── Credentials ─────────────────────────────────────────────────────────────
 * Verified programs / simulations / credentials only. Each is labelled
 * accurately — simulations are not presented as formal certifications.
 *
 * `certificateFile` points to a PDF served from `public/certificates/`
 * (viewed individually in the credential dialog). `badgeImage` /
 * `verificationUrl` support publicly verifiable badges (e.g. Credly).
 */

export type Credential = {
  id: string;
  title: string;
  provider: string;
  type: "Program" | "Simulation" | "Credential";
  description: string;
  date?: string;
  credentialUrl?: string;
  /** Link where the credential can be verified publicly (e.g. Credly). */
  verificationUrl?: string;
  /** PDF certificate served from /certificates/<file>. */
  certificateFile?: string;
  /** Image of the certificate (PNG/JPG) served from /certificates/<file>. */
  certificateImage?: string;
  /** External badge image (e.g. Credly). */
  badgeImage?: string;
  featured: boolean;
};

export const credentials: Credential[] = [
  {
    id: "mckinsey-forward",
    title: "McKinsey.org Forward Program",
    provider: "McKinsey & Company",
    type: "Program",
    description:
      "A professional development program covering structured problem solving, communication and workplace skills for career advancement.",
    badgeImage:
      "https://images.credly.com/images/94f4180f-4139-4529-9cd1-c5ae95b12f5f/linkedin_thumb_blob",
    verificationUrl:
      "https://www.credly.com/badges/1e0ee0a2-9d3d-4a3f-b364-bd0c3ed512d1",
    featured: true,
  },
  {
    id: "goldman-ops",
    title: "Operations Job Simulation",
    provider: "Goldman Sachs",
    type: "Simulation",
    description:
      "A hands-on job simulation in operations — working through realistic operational scenarios, prioritization and process-oriented decisions.",
    certificateFile: "/certificates/goldman-ops.pdf",
    featured: true,
  },
  {
    id: "siemens-pm",
    title: "Project Manager Job Simulation",
    provider: "Siemens Mobility",
    type: "Simulation",
    description:
      "A project-management simulation focused on planning, stakeholder coordination and structured execution within a mobility context.",
    certificateFile: "/certificates/siemens-pm.pdf",
    featured: true,
  },
  {
    id: "bcg-strategy-consulting",
    title: "Introduction to Strategy Consulting",
    provider: "Boston Consulting Group (BCG)",
    type: "Simulation",
    description:
      "A strategy-consulting simulation covering the fundamentals of consulting — problem framing, structured analysis and client-ready communication.",
    certificateFile: "/certificates/bcg-strategy-consulting.pdf",
    featured: false,
  },
  {
    id: "mastercard-advisors",
    title: "Advisors & Consulting Services Job Simulation",
    provider: "Mastercard",
    type: "Simulation",
    description:
      "A consulting-services job simulation focused on market analysis, client advisory work and structured recommendations.",
    certificateFile: "/certificates/mastercard-advisors.pdf",
    featured: false,
  },
  {
    id: "tata-esg",
    title: "ESG Job Simulation",
    provider: "Tata Group",
    type: "Simulation",
    description:
      "An ESG-focused job simulation exploring sustainability reporting, materiality and responsible business practice.",
    certificateFile: "/certificates/tata-esg.pdf",
    featured: false,
  },
  {
    id: "deloitte-data-analytics",
    title: "Data Analytics Job Simulation",
    provider: "Deloitte",
    type: "Simulation",
    description:
      "A data analytics job simulation covering data exploration, visualization and insight communication for real business questions.",
    certificateFile: "/certificates/deloitte-data-analytics.pdf",
    featured: false,
  },
  {
    id: "quantitative-research",
    title: "Quantitative Research Job Simulation",
    provider: "J.P. Morgan",
    type: "Simulation",
    description:
      "A quantitative research job simulation covering data-driven research, statistical reasoning and investment insight generation.",
    certificateFile: "/certificates/quantitative-research.pdf",
    featured: false,
  },
  {
    id: "sap-s4hana",
    title: "Implementing SAP S/4HANA Cloud for Contract Accounting",
    provider: "SAP",
    type: "Credential",
    description:
      "Learning path covering SAP S/4HANA Cloud implementation concepts for contract accounting — from configuration fundamentals to process integration.",
    certificateFile: "/certificates/sap-s4hana.pdf",
    featured: false,
  },
  {
    id: "sap-business-ai",
    title: "Infusing SAP Business AI into Finance Processes",
    provider: "SAP",
    type: "Credential",
    description:
      "Explores how SAP Business AI can be applied across finance processes — automation, insight generation and AI-assisted workflows.",
    certificateFile: "/certificates/sap-business-ai.pdf",
    featured: false,
  },
];
