import { Check, FileCheck2, FileText, Fingerprint, Link2, Minus, Sparkles } from "lucide-react";
import { StepFlow } from "@/components/visuals/StepFlow";

/** Icons for the four steps of the Hire flow, in order. */
const FLOW_ICONS = [FileText, Sparkles, Link2, FileCheck2];
import { FeatureGrid, Section } from "@/components/site-chrome";
import { HoverCard, Reveal } from "@/components/motion";
import { PipelineVisual } from "@/components/visuals/PipelineVisual";
import { ModesVisual } from "@/components/visuals/ModesVisual";
import { IntegrityVisual } from "@/components/visuals/IntegrityVisual";
import { AccessVisual } from "@/components/visuals/AccessVisual";
import { HIRE_FAIRNESS, HIRE_FLOW, HIRE_LAYERS, HIRE_MATRIX, HIRE_MODES, HIRE_MODULES, HIRE_SIGNALS } from "../content";

function Cell({ on }: { on: boolean }) {
  return on ? (
    <Check className="mx-auto size-4 text-success" aria-label="Allowed" />
  ) : (
    <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Not allowed" />
  );
}

/** Hire: the interview flow, platform modules, integrity engine and access layers. */
export function HireSection() {
  return (
    <>
      <Section id="hire" index="03" eyebrow="Hire" title="The AI that runs your first-round interview, and proves who answered it." copy="It interviews, assesses code, hears the voice round and watches for a second device, then hands your recruiter one report." />
      <Section sub id="hire-flow" eyebrow="Hire · The flow" title="From job description to hiring decision in one link.">
        <StepFlow steps={HIRE_FLOW.map((f, i) => ({ ...f, icon: FLOW_ICONS[i]! }))} />
      </Section>

      <Section sub id="hire-platform" eyebrow="Hire · Platform" title="An assessment engine, built module by module." visual={<PipelineVisual />}>
        <FeatureGrid items={HIRE_MODULES} columns={2} headingLevel="h4" />
        <div className="mt-6"><ModesVisual /></div>
      </Section>

      <Section sub id="hire-integrity" eyebrow="Hire · Integrity engine" title="Tab tracking is not cheating detection." copy="Detection looks at how an answer was written, not just whether the window lost focus.">
        <div className="grid items-center gap-8 lg:grid-cols-[1.6fr_1fr]">
          <FeatureGrid items={HIRE_SIGNALS} columns={2} headingLevel="h4" />
          <IntegrityVisual />
        </div>
        <p className="mt-10 font-display text-xl font-semibold text-foreground">Strict on cheating. Fair to honest candidates.</p>
        <div className="mt-6">
          <FeatureGrid items={HIRE_FAIRNESS.map((f) => ({ icon: Fingerprint, title: f.name, copy: f.copy }))} columns={2} headingLevel="h4" />
        </div>
      </Section>

      <Section sub id="hire-access" eyebrow="Hire · Access layers" title="Two layers. One org boundary. No accidental visibility." copy="A recruiter never sees another recruiter's candidates, and an admin never sees another company's data." visual={<AccessVisual />} flip>
        <Reveal as="ol" stagger className="grid gap-px overflow-hidden rounded-card border border-border bg-border lg:grid-cols-2">
          {HIRE_LAYERS.map((l, i) => (
            <li key={l.name} className="bg-card">
              <HoverCard className="h-full p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <l.icon className="size-5 text-primary" aria-hidden="true" />
                <span className="label-mono text-muted-foreground">Layer {i + 1}</span>
              </div>
              <h4 className="mt-5 font-display text-xl font-semibold text-foreground">{l.name}</h4>
              <p className="label-mono mt-1 text-muted-foreground">{l.tag}</p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{l.copy}</p>
              <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                {l.points.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-sm text-foreground">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {p}
                  </li>
                ))}
              </ul>
              </HoverCard>
            </li>
          ))}
        </Reveal>
        <Reveal className="mt-6 overflow-x-auto rounded-card border border-border bg-card">
          <table className="data-table min-w-[560px]">
            <caption className="sr-only">Capabilities by access layer</caption>
            <thead>
              <tr>
                <th scope="col">Capability</th>
                {["Admin", "Recruiter"].map((h) => <th key={h} scope="col" className="!text-center">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {HIRE_MATRIX.map((m) => (
                <tr key={m.cap}>
                  <th scope="row" className="text-left text-sm font-normal text-foreground">{m.cap}</th>
                  <td><Cell on={m.a} /></td>
                  <td><Cell on={m.r} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
        <p className="mt-5 text-sm text-muted-foreground">Access is issued by OTP only, and nobody selects their own role at sign-in.</p>
      </Section>
    </>
  );
}
