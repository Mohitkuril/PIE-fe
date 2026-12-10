import {
  ArrowRight,
  Brain,
  FileSearch,
  Gauge,
  Mic,
  ScanFace,
  ShieldAlert,
  Terminal,
  Users,
} from "lucide-react";
import { SiteShell, SectionHead, Eyebrow, CtaBand } from "../components/site-chrome";
import {  Reveal,
  CountUp,
  TiltCard,
  IntegrityFeed,
  FlowExplorer,
} from "../components/interactive";
import { Link } from "react-router-dom";



const CAPABILITIES = [
  {
    icon: Brain,
    title: "Adaptive AI questioning",
    copy: "Every question is generated from the JD, the company's own products and the candidate's last answer — with a rubric stored before the answer is ever given.",
  },
  {
    icon: Terminal,
    title: "Live coding assessment",
    copy: "In-browser IDE with automatic test-case validation, code-quality scoring and a spoken explanation round for technical roles.",
  },
  {
    icon: Mic,
    title: "Voice interview mode",
    copy: "Turn-by-turn conversational rounds for HR, Operations and Sales, with live transcript, replay and genuine cross-questioning.",
  },
  {
    icon: ScanFace,
    title: "Behavioural intelligence",
    copy: "Confidence index, communication depth, stability risk and offer-drop probability, each backed by quoted transcript evidence.",
  },
  {
    icon: ShieldAlert,
    title: "Second-device forensics",
    copy: "Typing rhythm, idle-then-dump bursts, off-screen typing and injected text expose the phone-and-ChatGPT workflow tab tracking misses.",
  },
  {
    icon: FileSearch,
    title: "Candidate Intelligence Report",
    copy: "Full Q&A transcript, per-answer AI scoring, integrity timeline, camera evidence and a downloadable PDF plus evidence pack.",
  },
];

const FLOW = [
  { step: "01", title: "Upload the JD", copy: "PDF, DOCX or paste. The engine extracts skills, responsibilities and seniority, and crawls the client website for product context." },
  { step: "02", title: "AI designs the round", copy: "Question count, duration and difficulty mix are decided by the JD — no sliders, no guesswork. Every candidate gets a unique set." },
  { step: "03", title: "Share one link", copy: "The candidate completes intake — CTC, notice period, per-skill experience, resume — then walks straight into the assessment." },
  { step: "04", title: "Read the verdict", copy: "Scores, behaviour, authenticity and a Strong Hire / Risky Hire / Not Recommended call against your per-JD passing bar." },
];

const STATS = [
  { to: 10, suffix: "", label: "Adaptive questions, sized by the JD" },
  { to: 9, suffix: "", label: "Scored dimensions per candidate" },
  { to: 12, suffix: "+", label: "Integrity signals tracked live" },
  { to: 3, suffix: "", label: "Access layers, org-scoped" },
];

function HomePage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-16 pt-16 md:pt-24">
        <Eyebrow>AI interview engine + recruitment pipeline</Eyebrow>
        <h1 className="mt-6 max-w-4xl font-display text-4xl font-bold leading-[1.08] text-foreground md:text-6xl">
          The AI that runs your <span className="text-primary">first round</span> interview — and proves
          who actually answered it.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
          PIE HIRE interviews the candidate, assesses the code, listens to the voice round, watches for the
          second device, and hands your recruiter a defensible Candidate Intelligence Report. Manual first
          round screening, gone.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/login"
            className="glow-ring inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
          >
            Enter the engine <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/old/hire/site/platform"
            className="rounded-lg border border-border px-6 py-3 text-sm font-semibold text-foreground transition hover:border-primary/50"
          >
            See how it works
          </Link>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-4 sm:grid-cols-2">
            {STATS.map((s, i) => (
              <Reveal key={s.label} delay={i * 80}>
                <TiltCard className="panel h-full p-5">
                  <p className="font-display text-3xl font-bold text-primary">
                    <CountUp to={s.to} suffix={s.suffix} />
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.label}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
          <Reveal delay={160}>
            <IntegrityFeed />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <SectionHead
          eyebrow="Capabilities"
          title="Everything a first round needs, run by one engine."
          copy="Technical and non-technical roles, text, audio and video modes — all scored on the same evidence-backed spine."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c, i) => (
            <Reveal key={c.title} delay={(i % 3) * 90}>
              <TiltCard className="panel group h-full p-6 hover:border-primary/40">
                <c.icon className="size-5 text-primary transition-transform duration-300 group-hover:scale-110" />
                <h3 className="mt-4 font-display text-base font-bold text-foreground">{c.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{c.copy}</p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <SectionHead eyebrow="The flow" title="From job description to hiring decision in one link." />
        <div className="mt-10">
          <Reveal>
            <FlowExplorer steps={FLOW} />
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHead
              eyebrow="Access layers"
              title="Three layers of control, scoped to your organisation."
              copy="Super user owns the platform and its scoring thresholds. Admins own their organisation and team. Recruiters run assessments and see only their own candidates."
            />
            <Link
              to="/old/hire/site/access-layers"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Explore the permissions model <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-3">
            {[
              { icon: Gauge, t: "Super user", c: "Global visibility, scoring weights, cheat thresholds and forensics sensitivity." },
              { icon: Users, t: "Admin / manager", c: "Whole-organisation reporting, recruiter provisioning and team analytics." },
              { icon: Brain, t: "Recruiter", c: "Job board, assessment creation, candidate links and their own reports." },
            ].map((r, i) => (
              <Reveal key={r.t} delay={i * 90}>
              <div className="panel flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:border-primary/40">
                <r.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.t}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{r.c}</p>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </SiteShell>
  );
}

export default HomePage;
