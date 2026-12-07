/**
 * Job families supported by the interview engine. Non-IT families (sales, HR,
 * operations, finance, marketing, support) never get coding questions — they get
 * scenario, judgement and craft questions specific to that function.
 */
export const DOMAINS = [
  "technology",
  "sales",
  "hr",
  "operations",
  "finance",
  "marketing",
  "customer_support",
  "general",
] as const;

export type Domain = (typeof DOMAINS)[number];

export const DOMAIN_LABEL: Record<Domain, string> = {
  technology: "Technology / IT",
  sales: "Sales & Business Development",
  hr: "Human Resources",
  operations: "Operations",
  finance: "Finance & Accounting",
  marketing: "Marketing",
  customer_support: "Customer Support",
  general: "General / Other",
};

export const CODING_DOMAINS: Domain[] = ["technology"];

export function isDomain(v: unknown): v is Domain {
  return typeof v === "string" && (DOMAINS as readonly string[]).includes(v);
}

export function normaliseDomain(v: unknown): Domain {
  return isDomain(v) ? v : "general";
}

/** What a real interviewer for this function actually probes. Fed into question generation. */
export const DOMAIN_COMPETENCIES: Record<Domain, string> = {
  technology:
    "system design, debugging under pressure, code quality, data modelling, trade-offs, production incidents, tooling depth.",
  sales:
    "pipeline building and qualification (BANT/MEDDIC style), cold outreach, discovery questioning, objection handling, negotiation and discounting discipline, quota attainment with real numbers, CRM hygiene, deal post-mortems, territory and ICP understanding.",
  hr: "end-to-end recruitment and sourcing metrics, stakeholder management, employee relations and grievance handling, disciplinary and exit conversations, payroll and statutory compliance, HR policy design, engagement and attrition control, HRMS tooling.",
  operations:
    "process design and SOPs, SLA and TAT management, capacity planning, escalation handling, vendor and cost control, quality audits, shrinkage/error reduction, MIS and daily reporting, cross-team coordination under deadlines.",
  finance:
    "month-end close, reconciliations, AR/AP control, budgeting and variance analysis, statutory compliance and taxation, audit readiness, cash-flow management, Excel/ERP depth, controls over errors and fraud.",
  marketing:
    "campaign planning and channel mix, budget and CAC/ROAS accountability, positioning and messaging, content and brand craft, funnel and attribution analysis, experimentation, agency and stakeholder management.",
  customer_support:
    "ticket handling and prioritisation, CSAT/first-response metrics, de-escalation of angry customers, product knowledge depth, process adherence vs judgement calls, documentation, shift and volume management.",
  general:
    "role-specific craft depth, ownership, judgement under ambiguity, stakeholder communication, measurable outcomes.",
};

/** Non-IT interviews are conversational: scenario, behavioural and metric-verification questions. */
export function domainGuidance(domain: Domain, roleTitle: string) {
  const d = normaliseDomain(domain);
  if (d === "technology") {
    return `This is a TECHNOLOGY role (${roleTitle}). Probe: ${DOMAIN_COMPETENCIES[d]}`;
  }
  return `This is a NON-IT ${DOMAIN_LABEL[d]} role (${roleTitle}). NEVER ask coding, algorithm or programming questions. Ask the way a seasoned ${DOMAIN_LABEL[d]} hiring manager would: real situations from their own work, exact numbers they owned, how they handled a hard case, and what they would do in a scenario this client actually faces. Probe: ${DOMAIN_COMPETENCIES[d]}`;
}
