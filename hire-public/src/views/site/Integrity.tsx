import { Camera, Clock, Eye, Fingerprint, Keyboard, MonitorSmartphone, ScrollText } from "lucide-react";
import { SiteShell, SectionHead, CtaBand } from "@/components/site/site-chrome";



const SIGNALS = [
  {
    icon: MonitorSmartphone,
    title: "Second-device detection",
    copy: "The classic workaround — photograph the question on a phone, paste the answer back — leaves a signature: long idle, then a large clean burst with almost no editing. PIE HIRE scores that pattern directly.",
  },
  {
    icon: Keyboard,
    title: "Typing forensics",
    copy: "Keystroke rhythm, burst size, edit ratio and rhythm variance separate genuine authoring from transcription. Metronomic typing is a transcription tell, not a talent tell.",
  },
  {
    icon: Eye,
    title: "Gaze & attention tracking",
    copy: "Sustained off-screen attention while text keeps appearing is flagged as off-screen typing — a far stronger signal than a single window blur.",
  },
  {
    icon: ScrollText,
    title: "Injected text detection",
    copy: "Text that appears faster than any human can type, without matching keystrokes, is recorded as injected content even when it never touches the clipboard.",
  },
  {
    icon: Camera,
    title: "Camera evidence",
    copy: "Every recorded violation captures a camera still. Recruiters see the grid, the reason and the surrounding context for each flag.",
  },
  {
    icon: Clock,
    title: "Forensics timeline",
    copy: "Each signal is stamped against elapsed session time, so the report shows exactly what fired and when — in the PDF and in the evidence pack.",
  },
];

const FAIRNESS = [
  { t: "Free glances", c: "Short looks away are expected. A configurable allowance absorbs them before anything counts as a strike." },
  { t: "Grace window", c: "Brief focus loss inside the grace period is logged as context, not a violation." },
  { t: "Sensitivity presets", c: "Lenient, balanced or strict per role, so a paper-and-pen coding role is not judged like a proctored exam." },
  { t: "Severity weighting", c: "A single paste and a confirmed second device are not the same event, and the authenticity score reflects that." },
];

function IntegrityPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-16">
        <SectionHead
          eyebrow="Integrity engine"
          title="Tab tracking is not cheating detection."
          copy="PIE HIRE assumes the candidate has a second screen, a phone and a chatbot open. Detection is built around how an answer was authored, not just whether the window lost focus."
        />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SIGNALS.map((s) => (
            <article key={s.title} className="panel h-full p-6 transition hover:border-primary/40">
              <s.icon className="size-5 text-primary" />
              <h3 className="mt-4 font-display text-base font-bold text-foreground">{s.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <SectionHead
              eyebrow="Fairness"
              title="Strict on cheating. Fair to honest candidates."
              copy="False positives cost you good hires, so every rule is tunable and every deduction is explained line by line in the recruiter's authenticity breakdown."
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FAIRNESS.map((f) => (
              <div key={f.t} className="panel p-5">
                <Fingerprint className="size-4 text-primary" />
                <p className="mt-3 text-sm font-semibold text-foreground">{f.t}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.c}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </SiteShell>
  );
}

export default IntegrityPage;
