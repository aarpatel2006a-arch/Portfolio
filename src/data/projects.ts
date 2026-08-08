/**
 * ─── Selected work ───────────────────────────────────────────────────────────
 * Case studies drawn exclusively from VERIFIED artifacts — the job
 * simulations and credentialed learning paths Aaryan completed (each backed
 * by a real certificate, viewable in the Credentials section).
 *
 * Everything here is honest: simulations are labelled as simulations, and
 * no client engagements, metrics or outcomes beyond the completion evidence
 * are claimed. `kind` distinguishes simulations from credentialed learning
 * paths so nothing reads as fabricated client work.
 */

export type Project = {
  id: string;
  slug: string;
  title: string;
  category: string;
  kind: "Job simulation" | "Learning path" | "Case study";
  excerpt: string;
  // full case study (consulting-style narrative)
  context?: string;
  problem?: string;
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
  /** Links back to the matching credential card in #credentials. */
  credentialId?: string;
  featured: boolean;
  published: boolean;
};

/** Case-study categories that projects can be tagged with. */
export const projectCategories = [
  "Business Analysis",
  "Market Research",
  "Financial Analysis",
  "Strategy",
  "Operations",
  "Research",
  "Event Management",
] as const;

/**
 * Verified work only. Each entry is backed by a completion certificate
 * (see src/data/credentials.ts → public/certificates/).
 */
export const projects: Project[] = [
  {
    id: "jpm-quant-research",
    slug: "quantitative-research",
    title: "Quantitative Research: From Data to Signal",
    category: "Financial Analysis",
    kind: "Job simulation",
    excerpt:
      "A J.P. Morgan quantitative research simulation — framing a research question, exploring a financial dataset and delivering an evidence-led conclusion the way a quant desk operates.",
    context:
      "J.P. Morgan's Quantitative Research job simulation. The brief was a realistic desk workflow: start from a loosely defined research objective, work with a real dataset, apply statistical reasoning, and present a structured finding.",
    problem:
      "Turn an unfamiliar financial dataset into a defensible, decision-ready signal — without letting the available data dictate the question.",
    research:
      "Structured the exercise around the research objective first: what decision was being supported, which variables mattered, and what would count as evidence.",
    analysis:
      "Applied statistical reasoning and quantitative techniques to test assumptions, isolate patterns and separate signal from noise in the data.",
    approach:
      "Worked the task as a junior quant researcher would — clear question, deliberate exploration, disciplined analysis, concise write-up.",
    solution:
      "Delivered a structured research output that connected the analysis to a clear, communicated investment insight.",
    outcome:
      "Completed the simulation end-to-end. The completion certificate is attached in Credentials.",
    learnings:
      "Discipline over cleverness: a clear question beats a clever answer every time.",
    tools: ["Statistical analysis", "Data interpretation", "Excel"],
    credentialId: "quantitative-research",
    featured: true,
    published: true,
  },
  {
    id: "goldman-operations",
    slug: "operations-under-pressure",
    title: "Operations Under Pressure",
    category: "Operations",
    kind: "Job simulation",
    excerpt:
      "A Goldman Sachs operations simulation — prioritising, coordinating and making process-oriented decisions in realistic operational scenarios.",
    context:
      "Goldman Sachs Operations job simulation, built around the kind of scenarios an operations analyst actually faces: competing priorities, process constraints and the need for structured judgement.",
    problem:
      "Keep operations moving when priorities collide — decide what matters most, in what order, and why.",
    research:
      "Mapped the scenarios and their constraints, identifying where process rules applied and where judgement was required.",
    analysis:
      "Weighed urgency against process risk, separating must-dos from nice-to-dos with a clear decision framework.",
    approach:
      "Applied a prioritisation-first mindset: establish criteria, rank, execute, document the reasoning.",
    solution:
      "Worked the scenarios to resolution with documented, defensible decisions at each step.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "Operations is decision-making under constraints — documentation is what makes it auditable.",
    tools: ["Process coordination", "Prioritisation", "Operational analysis"],
    credentialId: "goldman-ops",
    featured: true,
    published: true,
  },
  {
    id: "siemens-project-management",
    slug: "stakeholder-aligned-delivery",
    title: "Stakeholder-Aligned Delivery",
    category: "Strategy",
    kind: "Job simulation",
    excerpt:
      "A Siemens Mobility project management simulation — planning, coordinating stakeholders and executing with structure inside a mobility context.",
    context:
      "Siemens Mobility's Project Manager job simulation. The exercise placed project delivery inside a real-world context: constrained timelines, multiple stakeholders and the need for clear structure.",
    problem:
      "Deliver a project outcome when planning, stakeholders and execution all pull in different directions.",
    research:
      "Reviewed the project brief to understand scope, constraints and the stakeholders whose requirements had to be reconciled.",
    analysis:
      "Broke the work into phases, identified dependencies and pressure points before committing to a plan.",
    approach:
      "Structured execution: plan → coordinate → track → communicate, with stakeholder needs revisited at each gate.",
    solution:
      "Produced and followed a clear project plan, coordinating inputs and tracking progress against it.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "A project manager's real product is alignment — the plan is just the mechanism.",
    tools: ["Project planning", "Stakeholder management", "Coordination"],
    credentialId: "siemens-pm",
    featured: true,
    published: true,
  },
  {
    id: "bcg-strategy-consulting",
    slug: "introduction-to-strategy-consulting",
    title: "Introduction to Strategy Consulting",
    category: "Strategy",
    kind: "Job simulation",
    excerpt:
      "BCG's strategy consulting simulation — problem framing, structured analysis and client-ready communication, the fundamentals of the craft.",
    context:
      "Boston Consulting Group's Introduction to Strategy Consulting simulation, focused on how a consultant turns an ambiguous client ask into structured work.",
    problem:
      "Take a vague business question and convert it into a clear problem statement, an analytical plan and a communicable answer.",
    research:
      "Practised framing: clarifying the question, defining success and scoping what analysis the problem actually needs.",
    analysis:
      "Applied structured thinking — breaking the problem into components and approaching each with a hypothesis-led mindset.",
    approach:
      "Followed the consulting loop: frame → structure → analyse → communicate, at a foundational level.",
    solution:
      "Produced a structured, client-ready response to the simulation's business question.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "Consulting is structured curiosity — the framework exists to keep the thinking honest.",
    tools: ["Problem framing", "Structured analysis", "Communication"],
    credentialId: "bcg-strategy-consulting",
    featured: false,
    published: true,
  },
  {
    id: "mastercard-advisors",
    slug: "market-assessment-and-advisory",
    title: "Market Assessment & Advisory",
    category: "Strategy",
    kind: "Job simulation",
    excerpt:
      "Mastercard's Advisors & Consulting Services simulation — market analysis, client advisory work and structured recommendations.",
    context:
      "Mastercard's Advisors & Consulting Services job simulation, built around the advisory workflow: understand the market, form a view, recommend a course.",
    problem:
      "Develop a credible market assessment and advisory recommendation under the discipline of a consulting engagement.",
    research:
      "Analysed the market context provided in the brief, identifying the forces shaping the client's question.",
    analysis:
      "Structured the market into its key dimensions and weighed evidence before forming a recommendation.",
    approach:
      "Advisory discipline throughout: evidence first, recommendation second, rationale communicated clearly.",
    solution:
      "Delivered a structured recommendation with the reasoning laid out for the client.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "A recommendation without its reasoning is just an opinion.",
    tools: ["Market analysis", "Advisory", "Structured recommendations"],
    credentialId: "mastercard-advisors",
    featured: false,
    published: true,
  },
  {
    id: "tata-esg",
    slug: "esg-materiality-and-reporting",
    title: "ESG Materiality & Responsible Business",
    category: "Research",
    kind: "Job simulation",
    excerpt:
      "Tata's ESG job simulation — sustainability reporting, materiality and responsible business practice, worked as a structured exercise.",
    context:
      "Tata's ESG job simulation, introducing the discipline behind sustainability work: what gets reported, why it matters and how materiality is judged.",
    problem:
      "Make sustainability legible — determine what is material, what gets reported and how it connects to business practice.",
    research:
      "Engaged with ESG concepts — materiality, reporting frameworks and the link between sustainability and responsibility.",
    analysis:
      "Assessed which sustainability dimensions carry real weight for the simulated organisation.",
    approach:
      "Worked the reporting exercise with the structure of a research task: gather, assess, prioritise, present.",
    solution:
      "Delivered the simulation's ESG assessment with a clear materiality view.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "ESG work is analysis with a conscience — materiality is where the two meet.",
    tools: ["ESG reporting", "Materiality", "Sustainability analysis"],
    credentialId: "tata-esg",
    featured: false,
    published: true,
  },
  {
    id: "deloitte-data-analytics",
    slug: "data-analytics-for-decisions",
    title: "Data Analytics for Business Decisions",
    category: "Business Analysis",
    kind: "Job simulation",
    excerpt:
      "Deloitte's data analytics simulation — exploring data, building the visualisation and communicating the insight behind a business question.",
    context:
      "Deloitte's Data Analytics job simulation, focused on the full analytics loop rather than raw tooling: question → data → insight → story.",
    problem:
      "Turn a business question and its data into a clear, communicable insight non-technical stakeholders can act on.",
    research:
      "Explored the dataset with the business question in view, deciding what the data could and couldn't say.",
    analysis:
      "Built the analysis and visualisation, checking that the picture matched the evidence before presenting it.",
    approach:
      "Analytics as translation: keep the business question in the lead and let the data answer it.",
    solution:
      "Delivered a data-driven answer with a visualisation that made the insight legible.",
    outcome:
      "Completed the simulation; completion certificate attached in Credentials.",
    learnings:
      "Analytics earns its keep when the insight changes a decision, not when the chart is pretty.",
    tools: ["Data analysis", "Visualisation", "Insight communication"],
    credentialId: "deloitte-data-analytics",
    featured: false,
    published: true,
  },
  {
    id: "sap-s4hana",
    slug: "implementing-sap-s4hana-cloud",
    title: "Implementing SAP S/4HANA Cloud",
    category: "Business Analysis",
    kind: "Learning path",
    excerpt:
      "SAP's S/4HANA Cloud implementation learning path — configuration fundamentals through process integration for contract accounting.",
    context:
      "SAP's credentialed learning path on implementing SAP S/4HANA Cloud, with a focus on contract accounting — the bridge between finance process understanding and enterprise configuration.",
    problem:
      "Understand how a modern finance system is implemented — from configuration fundamentals to how processes integrate end-to-end.",
    research:
      "Worked through the implementation sequence: foundation concepts first, configuration, then process integration.",
    analysis:
      "Connected each configuration decision to the finance process it enables, building a mental model of the whole.",
    approach:
      "Learning by structure — follow the implementation path in order, then step back and check the whole picture.",
    solution:
      "Completed the credentialed learning path, demonstrating applied understanding of S/4HANA Cloud implementation concepts.",
    outcome:
      "Credential earned; certificate attached in Credentials.",
    learnings:
      "Enterprise systems are processes given software — understand the process and the configuration makes sense.",
    tools: ["SAP S/4HANA Cloud", "Finance processes", "System configuration"],
    credentialId: "sap-s4hana",
    featured: false,
    published: true,
  },
  {
    id: "sap-business-ai",
    slug: "business-ai-in-finance",
    title: "Business AI in Finance Processes",
    category: "Business Analysis",
    kind: "Learning path",
    excerpt:
      "SAP's Business AI learning path — how AI fits into finance processes: automation, insight generation and AI-assisted workflows.",
    context:
      "SAP's credentialed learning path on infusing Business AI into finance processes, exploring where AI genuinely changes finance work.",
    problem:
      "Understand where and how AI adds value inside finance processes — without treating it as a magic button.",
    research:
      "Worked through SAP's AI-in-finance curriculum: automation use cases, insight generation and the guardrails around them.",
    analysis:
      "Assessed which finance activities are ripe for AI assistance and which still need human judgement.",
    approach:
      "Studied the path as a future business analyst would — learning the capability landscape before claiming the skills.",
    solution:
      "Completed the credentialed learning path with an applied understanding of Business AI in finance.",
    outcome:
      "Credential earned; certificate attached in Credentials.",
    learnings:
      "Business AI is a tool for analysis — the analyst decides what to ask it.",
    tools: ["SAP Business AI", "Finance processes", "AI-assisted workflows"],
    credentialId: "sap-business-ai",
    featured: false,
    published: true,
  },
];
