import { ArrowRight } from "lucide-react";
import { Button } from "./ui/Button";

export default function CTA() {
  return (
    <section className="relative border-t border-[hsl(var(--border))] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative isolate overflow-hidden rounded-[calc(var(--radius)*2)] border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-6 py-16 text-center sm:px-12 lg:py-24">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,hsl(var(--info)/0.15),transparent_70%)]" />
          <div className="pie-grid-bg absolute inset-0 -z-10 opacity-40" />

          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Stop guessing. Start{" "}
            <span className="pie-shimmer-text">hiring with intelligence.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[hsl(var(--muted-foreground))]">
            Get the first 50 candidate analyses free — no card, no credit, no
            commitment. Bring your team along.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button size="lg">
              Start free
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline">
              Talk to sales
            </Button>
          </div>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
            SOC 2 · GDPR ready · Data never used to train external models
          </p>
        </div>
      </div>
    </section>
  );
}
