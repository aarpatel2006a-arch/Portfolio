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
    company: "Investvia",
    title: "Business Analyst",
    period: "December 2025 – March 2026",
    location: "Remote",
    type: "Business Analysis",
    summary:
      "Analytical support for an investment advisory business — market research, financial trend analysis and data-driven reporting for strategic decision-making.",
    responsibilities: [
      "Conducted market research and competitive analysis to identify growth opportunities in investment advisory business.",
      "Analyzed financial trends to inform planning and evaluation.",
      "Prepared data-driven reports supporting strategic decision-making.",
      "Built Excel-based tracking models for business reporting and opportunity evaluation.",
      "Collaborated across sales, operations and business development.",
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
    company: "Indian Council of Social Science Research",
    title: "Research Intern",
    period: "April 2025 – October 2025",
    location: "Indore, Madhya Pradesh, India",
    type: "Research",
    summary:
      "Systematic research operations — structured data collection, validation, documentation and quality-controlled reporting.",
    responsibilities: [
      "Conducted systematic data collection and feeding.",
      "Validated data and maintained data integrity across records.",
      "Wrote research documentation and reports.",
      "Maintained the research database with consistent quality checks.",
      "Supported methodology and timeline coordination.",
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
    id: "sage-university",
    company: "SAGE University",
    title: "Event Coordinator",
    period: "2023 – July 2026",
    location: "Indore, Madhya Pradesh, India",
    type: "Leadership & Event Operations",
    summary:
      "End-to-end coordination of six major university events — logistics, vendors, teams and problem solving under live deadlines.",
    responsibilities: [
      "Coordinated six major university events end-to-end.",
      "Managed event logistics and vendor communication.",
      "Led team collaboration and organizational management.",
      "Applied leadership, problem solving and organizational discipline.",
    ],
    skills: [
      "Event Coordination",
      "Logistics & Vendors",
      "Team Leadership",
      "Problem Solving",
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
    period: "2023",
    label: "Academic foundation",
    description:
      "Began a Bachelor of Business Administration in Banking & Financial Support Services at SAGE University Indore — building the analytical and financial base.",
    category: "academic",
    span: [2023, 2026.5],
  },
  {
    id: "research",
    period: "April 2025 – October 2025",
    label: "Research",
    description:
      "Research intern at the Indian Council of Social Science Research — systematic data collection, validation, documentation and database integrity.",
    category: "research",
    span: [2025.25, 2025.75],
  },
  {
    id: "analysis",
    period: "December 2025 – March 2026",
    label: "Business Analysis",
    description:
      "Business Analyst at Investvia — market and competitive research, financial trend analysis, Excel-based tracking models and data-driven reporting.",
    category: "analysis",
    span: [2025.92, 2026.17],
  },
  {
    id: "leadership",
    period: "2023 – July 2026",
    label: "University leadership & event operations",
    description:
      "Event Coordinator at SAGE University — six major events, end-to-end logistics, vendor coordination and team leadership.",
    category: "leadership",
    span: [2023, 2026.5],
  },
];
