import { ArrowRight, Sparkles, Upload } from "lucide-react";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import HeroBackground3D from "./HeroBackground3D";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroBackground3D />
      <div className="pie-grid-bg absolute inset-0 -z-10 opacity-50" />

      <div className="mx-auto max-w-7xl px-4 pb-28 pt-24 sm:px-6 sm:pt-32 lg:px-8 lg:pb-36 lg:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <div className="pie-anim-fade-in mb-6 flex justify-center">
            <Badge variant="info" className="font-mono text-[11px] uppercase tracking-widest">
              <Sparkles className="h-3 w-3" />
              AI-native hiring intelligence
            </Badge>
          </div>

          <h1 className="pie-anim-slide-up text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Hire the right candidate.{" "}
            <span className="pie-shimmer-text">Backed by intelligence,</span>{" "}
            <br className="hidden md:block" />
            not gut feeling.
          </h1>

          <p
            className="pie-anim-slide-up mx-auto mt-6 max-w-2xl text-base text-[hsl(var(--muted-foreground))] sm:text-lg"
            style={{ animationDelay: "120ms" }}
          >
            Upload a resume — PIE Hire analyses skill depth, authenticity,
            risk, negotiation dynamics, market context and role fit across six
            calibrated dimensions, then helps your team rank, compare and
            decide together.
          </p>

          <div
            className="pie-anim-slide-up mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
            style={{ animationDelay: "240ms" }}
          >
            <Button size="lg" className="group w-full sm:w-auto">
              <Upload className="h-4 w-4" />
              Upload a resume
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              See live demo
            </Button>
          </div>

          {/* Stats strip */}
          <div
            className="pie-anim-fade-in mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-[var(--radius)] border border-[hsl(var(--border))] bg-[hsl(var(--border))] sm:grid-cols-4"
            style={{ animationDelay: "360ms" }}
          >
            {[
              { k: "6", l: "Intelligence dimensions" },
              { k: "5", l: "Teammates per workspace" },
              { k: "<8s", l: "Avg. analysis time" },
              { k: "94%", l: "Recruiter agreement" },
            ].map((s) => (
              <div key={s.l} className="bg-[hsl(var(--background))] px-4 py-5">
                <div className="font-mono text-2xl font-semibold tracking-tight">{s.k}</div>
                <div className="mt-1 text-xs text-[hsl(var(--muted-foreground))]">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
