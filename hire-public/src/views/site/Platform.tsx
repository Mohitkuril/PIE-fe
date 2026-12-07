import { Building2, Code2, FileText, Gauge, ListChecks, Mic, Radar, Sparkles } from "lucide-react";
import { SiteShell, SectionHead, CtaBand } from "@/components/site/site-chrome";



const MODULES = [
  {
    icon: FileText,
    title: "Job description intelligence",
    copy: "Upload PDF or DOCX, or paste the JD. PIE HIRE extracts must-have and nice-to-have skills, responsibilities, seniority and domain, then keeps them editable before generation.",
  },
  {
    icon: Building2,
    title: "Client website intelligence",
    copy: "The crawler reads the homepage and relevant linked pages to build a company profile — industry, product type, likely stack and notable signals — so questions reference the real business.",
  },
  {
    icon: ListChecks,
    title: "Rubric-first question generation",
    copy: "Each question is created with its scoring rubric attached, weighted by seniority. Screening questions cover total experience, current and expected CTC and notice period before the technical set begins.",
  },
  {
    icon: Code2,
    title: "Coding assessment",
    copy: "A browser IDE with automatic test-case validation and code-quality scoring, followed by an explanation round so memorised solutions surface immediately.",
  },
  {
    icon: Mic,
    title: "Voice & non-IT rounds",
    copy: "HR, Operations and Sales get conversational voice interviews with push-to-talk, live transcript, question replay and follow-ups chained to the candidate's last answer.",
  },
  {
    icon: Radar,
    title: "Behavioural analysis",
    copy: "Text mode reads structure, depth, clarity and response timing. Audio reads tone, fillers, rhythm and hesitation. Video reads gaze, head movement and stress indicators.",
  },
  {
    icon: Gauge,
    title: "Per-JD passing bar",
    copy: "Recommended or Not Recommended is calculated against a bar you configure per job, not a fixed global threshold — so a junior ops role is not judged like a staff engineer.",
  },
  {
    icon: Sparkles,
    title: "Candidate Intelligence Report",
    copy: "Technical, communication, confidence and authenticity scores, cultural fit, stability risk, offer-drop probability, full transcript, integrity timeline and a PDF plus evidence pack.",
  },
];

const MODES = [
  { t: "Text", c: "Structure, logical depth, response timing and clarity — with AI-written-answer risk on every response." },
  { t: "Audio", c: "Tone variation, filler words, speech rhythm, hesitation patterns and confidence stability." },
  { t: "Video", c: "Eye movement, head movement, facial stress indicators and behavioural authenticity signals." },
];

function PlatformPage() {
  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-16">
        <SectionHead
          eyebrow="Platform"
          title="An assessment engine, built module by module."
          copy="Every module feeds the next: the JD shapes the questions, the questions carry their own rubrics, and the answers plus integrity signals produce one defensible report."
        />
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="grid gap-4 md:grid-cols-2">
          {MODULES.map((m) => (
            <article key={m.title} className="panel h-full p-6 transition hover:border-primary/40">
              <m.icon className="size-5 text-primary" />
              <h3 className="mt-4 font-display text-base font-bold text-foreground">{m.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-16">
        <SectionHead eyebrow="Interview modes" title="Text, audio, video — or all three in one round." />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {MODES.map((m) => (
            <div key={m.t} className="panel p-6">
              <p className="font-display text-lg font-bold text-primary">{m.t}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.c}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand />
    </SiteShell>
  );
}

export default PlatformPage;
