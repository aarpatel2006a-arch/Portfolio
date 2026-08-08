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
      "Team Collaboration",
      "Leadership",
      "Problem Solving",
      "Event Management",
    ],
  },
];
