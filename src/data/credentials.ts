/**
 * ─── Credentials ─────────────────────────────────────────────────────────────
 * Verified programs / simulations / credentials only. Each is labelled
 * accurately — simulations are not presented as formal certifications.
 *
 * `certificateFile` points to a PDF served from `public/certificates/`
 * (viewed individually in the credential dialog). `certificateImage` points to
 * a PNG/JPG of the certificate in the same folder. `badgeImage` /
 * `verificationUrl` support publicly verifiable badges (e.g. Credly, SAP).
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
    // Local copy of the Credly badge (hot-linking images.credly.com is not
    // reliably reachable from browsers, so the tile uses the downloaded file).
    badgeImage: "/certificates/mckinsey-forward.jpeg",
    certificateImage: "/certificates/mckinsey-forward.jpeg",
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
      "A hands-on job simulation in operations — foundations of operations and facilitating ultra-high net worth transactions with realistic, process-oriented decisions.",
    date: "July 9, 2026",
    certificateFile: "/certificates/goldman-ops.pdf",
    certificateImage: "/certificates/goldman-ops.png",
    featured: true,
  },
  {
    id: "siemens-pm",
    title: "Project Manager Job Simulation",
    provider: "Siemens Mobility",
    type: "Simulation",
    description:
      "A project-management simulation focused on developing key performance indicators (KPIs) and managing project dashboards within a mobility context.",
    date: "July 18, 2026",
    certificateFile: "/certificates/siemens-pm.pdf",
    certificateImage: "/certificates/siemens-pm.png",
    featured: true,
  },
  {
    id: "bcg-strategy-consulting",
    title: "Introduction to Strategy Consulting",
    provider: "Boston Consulting Group (BCG)",
    type: "Simulation",
    description:
      "A strategy-consulting simulation covering the fundamentals of consulting — challenging mental models, building new frameworks and client-ready communication.",
    date: "July 17, 2026",
    certificateFile: "/certificates/bcg-strategy-consulting.pdf",
    certificateImage: "/certificates/bcg-strategy-consulting.png",
    featured: false,
  },
  {
    id: "mastercard-advisors",
    title: "Advisors & Consulting Services Job Simulation",
    provider: "Mastercard",
    type: "Simulation",
    description:
      "A consulting-services job simulation focused on promotion optimization and data-driven storytelling for client advisory work.",
    date: "July 16, 2026",
    certificateFile: "/certificates/mastercard-advisors.pdf",
    certificateImage: "/certificates/mastercard-advisors.png",
    featured: false,
  },
  {
    id: "tata-esg",
    title: "ESG Job Simulation",
    provider: "Tata Group",
    type: "Simulation",
    description:
      "An ESG-focused job simulation — understanding and analysing client needs, assessing sustainability solutions through comparative analysis, and presenting a fitment matrix.",
    date: "July 16, 2026",
    certificateFile: "/certificates/tata-esg.pdf",
    certificateImage: "/certificates/tata-esg.png",
    featured: false,
  },
  {
    id: "deloitte-data-analytics",
    title: "Data Analytics Job Simulation",
    provider: "Deloitte",
    type: "Simulation",
    description:
      "A data analytics job simulation covering data analysis and forensic technology for real business questions.",
    date: "July 10, 2026",
    certificateFile: "/certificates/deloitte-data-analytics.pdf",
    certificateImage: "/certificates/deloitte-data-analytics.png",
    featured: false,
  },
  {
    id: "quantitative-research",
    title: "Quantitative Research Job Simulation",
    provider: "J.P. Morgan",
    type: "Simulation",
    description:
      "A quantitative research job simulation covering data-driven research, statistical reasoning and investment insight generation.",
    date: "July 9, 2026",
    certificateFile: "/certificates/quantitative-research.pdf",
    certificateImage: "/certificates/quantitative-research.png",
    featured: false,
  },
  {
    id: "sap-s4hana",
    title: "Implementing SAP S/4HANA Cloud for Contract Accounting",
    provider: "SAP",
    type: "Credential",
    description:
      "Learning path covering SAP S/4HANA Cloud implementation concepts for contract accounting — from configuration fundamentals to process integration.",
    date: "July 6, 2026",
    certificateFile: "/certificates/sap-s4hana.pdf",
    certificateImage: "/certificates/sap-s4hana.png",
    featured: false,
  },
  {
    id: "sap-business-ai",
    title: "Infusing SAP Business AI into Finance Processes",
    provider: "SAP",
    type: "Credential",
    description:
      "Beginner-level SAP Learning course: SAP's AI strategy and its implications for financial operations — the AI offerings within SAP for finance and how they address key finance challenges.",
    date: "July 1, 2026",
    verificationUrl:
      "https://badger.learning.sap.com/verify/xapav-kigot-delys-rilir-rical",
    certificateFile: "/certificates/sap-business-ai.pdf",
    certificateImage: "/certificates/sap-business-ai.png",
    featured: false,
  },
];
