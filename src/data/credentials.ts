/**
 * ─── Credentials ─────────────────────────────────────────────────────────────
 * Verified programs / simulations / credentials only. Each is labelled
 * accurately — simulations are not presented as formal certifications.
 * URL fields are optional and only rendered when a real link exists.
 */

export type Credential = {
  id: string;
  title: string;
  provider: string;
  type: "Program" | "Simulation" | "Credential";
  description: string;
  date?: string;
  credentialUrl?: string;
  verificationUrl?: string;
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
    featured: true,
  },
  {
    id: "goldman-ops",
    title: "Operations Job Simulation",
    provider: "Goldman Sachs",
    type: "Simulation",
    description:
      "A hands-on job simulation in operations — working through realistic operational scenarios, prioritization and process-oriented decisions.",
    featured: true,
  },
  {
    id: "siemens-pm",
    title: "Project Manager Job Simulation",
    provider: "Siemens Mobility",
    type: "Simulation",
    description:
      "A project-management simulation focused on planning, stakeholder coordination and structured execution within a mobility context.",
    featured: true,
  },
  {
    id: "sap-s4hana",
    title: "Implementing SAP S/4HANA Cloud for Contract Accounting",
    provider: "SAP",
    type: "Credential",
    description:
      "Learning path covering SAP S/4HANA Cloud implementation concepts for contract accounting — from configuration fundamentals to process integration.",
    featured: false,
  },
  {
    id: "sap-business-ai",
    title: "Infusing SAP Business AI into Finance Processes",
    provider: "SAP",
    type: "Credential",
    description:
      "Explores how SAP Business AI can be applied across finance processes — automation, insight generation and AI-assisted workflows.",
    featured: false,
  },
];
