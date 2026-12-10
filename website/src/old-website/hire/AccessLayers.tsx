import { Check, Minus, ShieldCheck, Users, UserCog } from "lucide-react";
import { SiteShell, SectionHead, CtaBand } from "../components/site-chrome";
import { Link } from "react-router-dom";



const LAYERS = [
  {
    icon: ShieldCheck,
    name: "Super user",
    tag: "Platform owner",
    copy: "Sees every organisation on the platform. Provisions admins and recruiters, tunes the scoring weights, cheat thresholds and forensics sensitivity, and reviews aggregate true-positive and false-positive rates for the detection engine.",
    points: [
      "Global analytics across all organisations",
      "Scoring weights and passing-bar defaults",
      "Forensics sensitivity thresholds",
      "Detector accuracy review",
      "Provision admins and recruiters",
    ],
  },
  {
    icon: Users,
    name: "Admin / manager",
    tag: "Organisation owner",
    copy: "Owns one organisation. Sees every assessment, report and recruiter inside it, provisions recruiters onto their own team, and tracks team-level AI performance — without touching platform-wide configuration.",
    points: [
      "Whole-organisation reports and analytics",
      "Provision and suspend recruiters",
      "Team AI performance dashboards",
      "Outcome feedback across the org",
      "No platform-level config access",
    ],
  },
  {
    icon: UserCog,
    name: "Recruiter",
    tag: "Runs the round",
    copy: "Uploads job descriptions, generates assessments, shares candidate links, and reads the Candidate Intelligence Reports for their own candidates only — nobody else's pipeline is visible.",
    points: [
      "Job board and JD upload",
      "Create and regenerate assessments",
      "Share candidate links directly",
      "Own candidates' reports and PDFs",
      "Evidence pack download",
    ],
  },
];

const MATRIX: Array<{ cap: string; s: boolean; a: boolean; r: boolean }> = [
  { cap: "Create assessments and share candidate links", s: true, a: true, r: true },
  { cap: "View own candidates' reports", s: true, a: true, r: true },
  { cap: "View the whole organisation's reports", s: true, a: true, r: false },
  { cap: "Provision and suspend recruiters", s: true, a: true, r: false },
  { cap: "Provision admins / organisation owners", s: true, a: false, r: false },
  { cap: "Cross-organisation platform analytics", s: true, a: false, r: false },
  { cap: "Scoring weights and cheat thresholds", s: true, a: false, r: false },
  { cap: "Forensics sensitivity and accuracy review", s: true, a: false, r: false },
];

function Cell({ on }: { on: boolean }) {
  return on ? (
    <Check className="mx-auto size-4 text-chart-4" aria-label="Allowed" />
  ) : (
    <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Not allowed" />
  );
}

function LayersPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-16">
        <SectionHead
          eyebrow="Access layers"
          title="Three layers. One org boundary. No accidental visibility."
          copy="Every record carries an organisation and an owner, so a recruiter never sees another recruiter's candidates and an admin never sees another company's data."
        />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-4 lg:grid-cols-3">
          {LAYERS.map((l, i) => (
            <article key={l.name} className="panel relative h-full p-6">
              <span className="font-mono text-xs text-primary">Layer {i + 1}</span>
              <l.icon className="mt-3 size-5 text-primary" />
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">{l.name}</h3>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{l.tag}</p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{l.copy}</p>
              <ul className="mt-4 space-y-2">
                {l.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-xs text-foreground">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-primary" /> {p}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <SectionHead eyebrow="Permissions matrix" title="Who can do what." />
        <div className="panel mt-8 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-5 py-4 text-left text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Capability
                </th>
                {["Super user", "Admin", "Recruiter"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-4 text-center text-[11px] uppercase tracking-[0.14em] text-primary"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((m) => (
                <tr key={m.cap} className="border-b border-border/60 last:border-0">
                  <td className="px-5 py-3.5 text-xs text-foreground">{m.cap}</td>
                  <td className="px-5 py-3.5">
                    <Cell on={m.s} />
                  </td>
                  <td className="px-5 py-3.5">
                    <Cell on={m.a} />
                  </td>
                  <td className="px-5 py-3.5">
                    <Cell on={m.r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Access is issued by OTP only — nobody selects their own role at sign-in.{" "}
          <Link to="/login" className="text-primary hover:underline">
            Sign in to your console
          </Link>
          .
        </p>
      </section>

      <CtaBand />
    </SiteShell>
  );
}

export default LayersPage;
