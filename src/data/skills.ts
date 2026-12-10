/**
 * ─── Skills ──────────────────────────────────────────────────────────────────
 * Interactive capability clusters. No fake percentages — each cluster is a
 * set of capabilities the professional actually uses.
 */

export type SkillCluster = {
  id: string;
  label: string;
  index: string;
  description: string;
  skills: string[];
};

/**
 * Tools mapped to the capabilities they serve — the explicit link between
 * the working toolkit (cluster 03) and what each tool is actually used for.
 * Everything here is derived from the verified skill clusters above and the
 * responsibilities in experience.ts; no tool claims capabilities the record
 * doesn't support.
 */
export type ToolLink = {
  tool: string;
  /** Stable id matching the SVG fragment key used by the tools grid. */
  id: "excel" | "sap" | "cloud" | "ai" | "slides" | "workspace" | "data";
  serves: string[];
};

export const toolLinks: ToolLink[] = [
  {
    tool: "Microsoft Excel",
    id: "excel",
    serves: ["Financial Analysis", "Data Interpretation", "Business Reporting"],
  },
  {
    tool: "SAP ERP",
    id: "sap",
    serves: ["Enterprise Processes", "Process Improvement"],
  },
  {
    tool: "SAP S/4HANA Cloud",
    id: "cloud",
    serves: ["Finance Processes", "System Configuration"],
  },
  {
    tool: "SAP Business AI",
    id: "ai",
    serves: ["AI-assisted Analysis", "Finance Automation"],
  },
  {
    tool: "Microsoft PowerPoint",
    id: "slides",
    serves: ["Corporate Communications", "Business Reporting"],
  },
  {
    tool: "Google Workspace",
    id: "workspace",
    serves: ["Collaboration", "Documentation"],
  },
  {
    tool: "Data Management Systems",
    id: "data",
    serves: ["Data Validation", "Research Operations"],
  },
];

export const skillClusters: SkillCluster[] = [
  {
    id: "business-analysis",
    label: "Business & Analysis",
    index: "01",
    description:
      "Structured analysis of markets, finances and processes — turning raw information into decisions.",
    skills: [
      "Strategic Planning",
      "Market Research",
      "Competitive Analysis",
      "Financial Analysis",
      "Investment Research",
      "Budgeting",
      "Cost Control",
      "Risk Assessment",
      "Data Interpretation",
      "Process Improvement",
      "Business Reporting",
    ],
  },
  {
    id: "enterprise-systems",
    label: "Enterprise Systems",
    index: "02",
    description:
      "Developing expertise in modern enterprise platforms and business AI applications.",
    skills: [
      "SAP ERP",
      "SAP S/4HANA Cloud",
      "SAP Business AI",
      "Data Management Systems",
    ],
  },
  {
    id: "tools",
    label: "Tools",
    index: "03",
    description:
      "The working toolkit for analysis, documentation and communication.",
    skills: [
      "Microsoft Excel",
      "VLOOKUP",
      "Pivot Tables",
      "SQL (Learning)",
      "Tableau (Learning)",
      "Microsoft Word",
      "Microsoft PowerPoint",
      "Google Workspace",
    ],
  },
  {
    id: "professional",
    label: "Professional",
    index: "04",
    description:
      "How the work gets done — communication, leadership and delivery under pressure.",
    skills: [
      "Corporate Communications",
      "Stakeholder Management",
      "Cross-Functional Coordination",
      "Project Execution",
      "Team Collaboration",
      "Leadership",
      "Problem Solving",
      "Event Management",
    ],
  },
];
