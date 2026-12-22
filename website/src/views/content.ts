import {
  BrainCircuit, Building2, Camera, CircleDot, Clock, Code2, Eye, FileText, Fingerprint, Gauge, GitCompareArrows,
  Keyboard, ListChecks, Mic, MonitorSmartphone, Radar, ScrollText, ShieldCheck, Sparkles, UploadCloud, UserCog,
  Users, Workflow,
} from "lucide-react";
import type { ProductScope } from "@pie/api-client";
import type { ComponentType } from "react";

type Feature = { icon: ComponentType<{ className?: string }>; title: string; copy: string };

// All copy for the public site. Every number on the page is the length of one of these lists, so nothing is invented.

// ---- PIE: CV evaluation ----

/** The six dimensions every CV is scored on in the CV Analysis report. */
export const DIMENSIONS = [
  { name: "Skill intelligence", icon: BrainCircuit, detail: "Depth the CV demonstrates against the role's core capabilities." },
  { name: "Role compatibility", icon: CircleDot, detail: "The whole role, not just keyword overlap." },
  { name: "Level fit", icon: Gauge, detail: "Seniority and ownership against the level the JD asks for." },
  { name: "Must-have match", icon: Radar, detail: "Each must-have from the JD, and which ones are missing." },
  { name: "Stability & risk", icon: ShieldCheck, detail: "Tenure patterns and attrition signals, tied to the CV lines behind them." },
  { name: "Authenticity engine", icon: Fingerprint, detail: "Inconsistencies in dates, titles and claims, for a human to review." },
] as const;

export const PIE_STEPS: Feature[] = [
  { icon: FileText, title: "Add the job description", copy: "Upload or paste the JD. PIE pulls out the must-haves and the level." },
  { icon: UploadCloud, title: "Upload the CVs", copy: "Add candidate CVs to the workspace." },
  { icon: ListChecks, title: "Read the analysis", copy: "Each CV gets a report on six dimensions, with evidence. One credit per CV." },
  { icon: GitCompareArrows, title: "Compare and decide", copy: "Compare shortlisted candidates side by side on the same dimensions." },
];

export const PIE_ROLES: Feature[] = [
  { icon: UserCog, title: "Admin", copy: "Invites people, assigns roles and manages credits and the plan." },
  { icon: Users, title: "Analyzer", copy: "Uploads JDs and CVs, runs analyses and compares candidates." },
  { icon: Eye, title: "Viewer", copy: "Reviews jobs, candidates and reports, and can request more access." },
];

// ---- Hire: interviews, integrity, pipeline ----

export const HIRE_FLOW = [
  { title: "Upload the JD", copy: "PDF, DOCX or paste. Hire extracts skills, seniority and product context." },
  { title: "AI designs the round", copy: "Question count, duration and difficulty come from the JD. Every candidate gets a unique set." },
  { title: "Share one link", copy: "The candidate completes intake, then goes straight into the assessment." },
  { title: "Read the verdict", copy: "Scores, authenticity and a Strong Hire / Risky Hire / Not Recommended call against your bar." },
];

export const HIRE_MODULES: Feature[] = [
  { icon: FileText, title: "Job description intelligence", copy: "Extracts must-have skills, responsibilities and seniority from the JD." },
  { icon: Building2, title: "Client website intelligence", copy: "Reads the client's website so questions fit the real business." },
  { icon: ListChecks, title: "Rubric-first question generation", copy: "Each question comes with its scoring rubric, weighted by seniority." },
  { icon: Code2, title: "Coding assessment", copy: "A browser IDE with test-case validation and an explanation round." },
  { icon: Mic, title: "Voice and non-IT rounds", copy: "Conversational voice interviews with a live transcript and follow-ups." },
  { icon: Radar, title: "Behavioural analysis", copy: "Reads structure, tone, gaze and hesitation across text, audio and video." },
  { icon: Gauge, title: "Per-JD passing bar", copy: "A recommended call against a bar you set per job." },
  { icon: Workflow, title: "Recruitment pipeline (ATS)", copy: "Public apply link, pipeline stages, offer or rejection, and read-only client access." },
  { icon: Sparkles, title: "Candidate Intelligence Report", copy: "Scores, transcript, integrity timeline, PDF and evidence pack in one report." },
];

export const HIRE_MODES = [
  { name: "Text", copy: "Structure, depth, timing and AI-written-answer risk." },
  { name: "Audio", copy: "Tone, fillers, rhythm and hesitation." },
  { name: "Video", copy: "Eye and head movement and stress indicators." },
];

export const HIRE_SIGNALS: Feature[] = [
  { icon: MonitorSmartphone, title: "Second-device detection", copy: "A phone photo and a pasted answer leave a signature Hire scores directly." },
  { icon: Keyboard, title: "Typing forensics", copy: "Keystroke rhythm and edit ratio separate authoring from transcription." },
  { icon: Eye, title: "Gaze and attention tracking", copy: "Sustained off-screen attention while text keeps appearing is flagged." },
  { icon: ScrollText, title: "Injected text detection", copy: "Text appearing faster than anyone can type is recorded as injected." },
  { icon: Camera, title: "Camera evidence", copy: "Every recorded violation captures a camera still with its context." },
  { icon: Clock, title: "Forensics timeline", copy: "Each signal is stamped with session time, in the PDF and evidence pack." },
];

export const HIRE_FAIRNESS = [
  { name: "Free glances", copy: "Short looks away don't count as a strike." },
  { name: "Grace window", copy: "Brief focus loss is logged as context, not a violation." },
  { name: "Sensitivity presets", copy: "Lenient, balanced or strict, set per role." },
  { name: "Severity weighting", copy: "A paste and a confirmed second device weigh differently." },
];

export const HIRE_LAYERS = [
  {
    icon: Users, name: "Admin", tag: "Organisation owner",
    copy: "Owns one organisation. Sees every assessment, report and recruiter inside it, and adds or suspends recruiters on their own team.",
    points: ["Whole-organisation reports and analytics", "Provision and suspend recruiters", "Team AI performance dashboards"],
  },
  {
    icon: UserCog, name: "Recruiter", tag: "Runs the round",
    copy: "Uploads job descriptions, generates assessments, shares candidate links, and reads the reports for their own candidates only.",
    points: ["Job board and JD upload", "Create and regenerate assessments", "Own candidates' reports and PDFs"],
  },
];

export const HIRE_MATRIX: Array<{ cap: string; a: boolean; r: boolean }> = [
  { cap: "Create assessments and share candidate links", a: true, r: true },
  { cap: "View own candidates' reports", a: true, r: true },
  { cap: "View the whole organisation's reports", a: true, r: false },
  { cap: "Provision and suspend recruiters", a: true, r: false },
];

// ---- Together and plans ----

/** What the two products share, taken from how the app is built (shared login, one team screen, separate wallets). */
export const TOGETHER: Feature[] = [
  { icon: UserCog, title: "One login", copy: "One sign-in for both products." },
  { icon: Users, title: "One place for your team", copy: "Team members and invitations are managed in one place." },
  { icon: Gauge, title: "One workspace", copy: "Hire opens inside your PIE layout, so you never leave the app." },
  { icon: FileText, title: "Separate wallets", copy: "PIE Report credits and Hire's screening and interview credits are kept apart." },
];

export type PlanOption = {
  scope: ProductScope;
  label: string;
  summary: string;
  credits: string[];
  includes: string[];
};

/**
 * The three options a plan can have: the `product_scope` values PIE, HIRE and BOTH that the backend accepts
 * (subscription_plans.product_scope) and the Subscriptions screen shows. Credit names are CREDIT_TYPE_LABEL
 * from @pie/api-client. No prices: they are set per plan by the Super Admin, so the site doesn't state any.
 */
export const PLAN_OPTIONS: PlanOption[] = [
  {
    scope: "PIE",
    label: "PIE",
    summary: "Evaluate every CV against the role, with the evidence behind each score.",
    credits: ["PIE Report"],
    includes: ["CV analysis across six dimensions", "Side-by-side candidate comparison", "Admin, Analyzer and Viewer roles"],
  },
  {
    scope: "HIRE",
    label: "Hire",
    summary: "Run the first-round interview and the recruitment pipeline, with integrity checks on every answer.",
    credits: ["AI Screening", "AI Interview"],
    includes: ["Adaptive AI interview, coding and voice rounds", "Integrity engine and second-device forensics", "Candidate Intelligence Report and ATS pipeline"],
  },
  {
    scope: "BOTH",
    label: "PieHire",
    summary: "PieHire in full: evaluate CVs, then interview and verify the people you shortlist.",
    credits: ["PIE Report", "AI Screening", "AI Interview"],
    includes: ["Everything in PIE", "Everything in Hire", "One organisation, one login, three credit wallets"],
  },
];
