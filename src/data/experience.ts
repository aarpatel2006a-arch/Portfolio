/**
 * ─── Professional journey & experience ───────────────────────────────────────
 * Only verified roles and responsibilities. Do not add client counts,
 * revenue, percentages or other unverified metrics.
 */

export type Role = {
  id: string;
  company: string;
  title: string;
  period: string;
  location: string;
  type: string;
  summary: string;
  responsibilities: string[];
  /** Capabilities this role developed — drawn from the same verified
   *  responsibilities; nothing invented. Rendered as the role's "what it
   *  built" line so the timeline reads as growth, not just duties. */
  skills: string[];
};

export const roles: Role[] = [
  {
    id: "investvia",
    company: "Investvia Private Limited",
    title: "Business Analyst Intern",
    period: "December 2025 – March 2026",
    location: "Indore, Madhya Pradesh, India (On-site)",
    type: "Business Analysis",
    summary:
      "Analytical support for an investment advisory business — market research, financial trend analysis and Excel-based reporting for strategic decision-making.",
    responsibilities: [
      "Built Excel-based tracking models to strengthen business reporting and opportunity evaluation.",
      "Analyzed financial trends and conducted market and competitor research to support strategic decisions.",
      "Collaborated with cross-functional teams across sales, operations and business development.",
    ],
    skills: [
      "Market Research",
      "Competitive Analysis",
      "Financial Analysis",
      "Data-driven Reporting",
      "Strategic Decision Support",
    ],
  },
  {
    id: "icssr",
    company: "Indian Council of Social Science Research (ICSSR)",
    title: "Research Intern",
    period: "April 2025 – July 2025",
    location: "Indore, Madhya Pradesh, India",
    type: "Research",
    summary:
      "Research operations — supervised data collection, validation and analysis across academic research projects.",
    responsibilities: [
      "Supervised data collection, validation and analysis across academic research projects.",
      "Processed 500+ records weekly with high accuracy using Excel and reporting tools.",
      "Converted research findings into structured insights for reports and presentations.",
      "Supported methodology, surveys, documentation and stakeholder coordination.",
    ],
    skills: [
      "Data Collection",
      "Data Validation",
      "Documentation",
      "Research Coordination",
      "Quality Checks",
    ],
  },
  {
    id: "sage-secretary",
    company: "SAGE University",
    title: "Secretary, Event Management Club",
    period: "August 2025 – June 2026",
    location: "Indore, Madhya Pradesh, India",
    type: "Leadership & Event Operations",
    summary:
      "Direct planning and execution of university events with teams of 50+ members.",
    responsibilities: [
      "Direct planning and execution of university events with teams of 50+ members.",
      "Oversee budgets, vendor negotiations, timelines and operational delivery.",
      "Streamlined coordination workflows, communication flow and execution efficiency.",
    ],
    skills: [
      "Event Coordination",
      "Budgeting & Vendors",
      "Team Leadership",
      "Process Improvement",
      "Operational Delivery",
    ],
  },
  {
    id: "sage-university",
    company: "SAGE University",
    title: "Event Coordinator",
    period: "August 2023 – July 2025",
    location: "Indore, Madhya Pradesh, India",
    type: "Leadership & Event Operations",
    summary:
      "End-to-end coordination of major conclaves, summits and conferences — financial planning, resource allocation and cost control.",
    responsibilities: [
      "Coordinated 6+ major conclaves, summits and conferences with 500+ attendees.",
      "Oversaw end-to-end financial planning, resource allocation and cost control.",
      "Managed delivery from inception through completion.",
    ],
    skills: [
      "Event Coordination",
      "Financial Planning",
      "Resource Allocation",
      "Cost Control",
      "Operational Discipline",
    ],
  },
];

/** Scroll-driven journey timeline (visual narrative of the professional arc). */
export type JourneyEntry = {
  id: string;
  period: string;
  label: string;
  description: string;
  category: "academic" | "research" | "analysis" | "leadership";
  /**
   * The same date range as `period`, expressed as decimal years so it can be
   * plotted on the journey chart next to the list. Presentational only — it
   * plots the facts already stated in `period`, it never adds new ones.
   */
  span: [number, number];
};

export const journey: JourneyEntry[] = [
  {
    id: "foundation",
    period: "September 2023 – July 2026",
    label: "Academic foundation",
    description:
      "Began a Bachelor of Business Administration in Banking and Finance at SAGE University Indore — building the analytical and financial base.",
    category: "academic",
    span: [2023.67, 2026.5],
  },
  {
    id: "research",
    period: "April 2025 – July 2025",
    label: "Research",
    description:
      "Research intern at the Indian Council of Social Science Research — supervised data collection, validation and analysis, processing 500+ records weekly.",
    category: "research",
    span: [2025.25, 2025.5],
  },
  {
    id: "analysis",
    period: "December 2025 – March 2026",
    label: "Business Analysis",
    description:
      "Business Analyst Intern at Investvia — Excel-based tracking models, financial trend analysis, and market and competitor research.",
    category: "analysis",
    span: [2025.92, 2026.17],
  },
  {
    id: "leadership",
    period: "August 2023 – June 2026",
    label: "University leadership & event operations",
    description:
      "Event Coordinator and later Secretary of the Event Management Club at SAGE University — 6+ major events with 500+ attendees and teams of 50+ members.",
    category: "leadership",
    span: [2023.58, 2026.42],
  },
];
