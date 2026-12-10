import type { CSSProperties } from "react";
import { MetricGrid, cn } from "@pie/ui";
import { HoverCard, CountUp } from "@/components/motion";
import { PrimaryLink, SecondaryLink, SectionLabel, WIDTH } from "@/components/site-chrome";
import { DIMENSIONS, HIRE_MODES, PLAN_OPTIONS } from "../content";
import { HeroVisual } from "./HeroVisual";

/** Headline words rise out of a mask one after another (the old site's hero entrance). */
function Words({ text, from }: { text: string; from: number }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      <span className="piehire-mask">
        <span className="piehire-word" style={{ "--i": from + i } as CSSProperties}>{word}</span>
      </span>{" "}
    </span>
  ));
}

const LEAD = "Evaluate every candidate and interview them,";
const EMPHASIS = "with the evidence attached.";

export function Hero() {
  return (
    <div className={cn(WIDTH, "pt-6 lg:pt-10")}>
      <section aria-labelledby="hero-title" className="overflow-hidden rounded-card bg-ink text-ink-foreground shadow-card">
        <HoverCard className="grid items-center gap-10 px-6 pb-12 pt-12 sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:px-16 lg:pb-16 lg:pt-20">
          <div>
            <SectionLabel tone="ink">PieHire · Plutus Intelligence Engine</SectionLabel>
            <h1 id="hero-title" className="mt-6 max-w-5xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-[60px]">
              <Words text={LEAD} from={0} />
              <span className="text-primary"><Words text={EMPHASIS} from={LEAD.split(" ").length} /></span>
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink-muted lg:text-lg">
              PieHire is two products on one login. PIE reads every CV against the role across six dimensions.
              Hire runs the first-round interview and shows who really answered it. Take one, or take both.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <PrimaryLink to="/login">Sign in or sign up</PrimaryLink>
              <SecondaryLink to="/#plans" tone="ink">Choose what you need</SecondaryLink>
            </div>
          </div>
          <HeroVisual />
        </HoverCard>
        <MetricGrid
          tone="ink"
          items={[
            { label: "Products", value: <CountUp to={2} />, hint: "PIE · Hire" },
            { label: "Dimensions per CV", value: <CountUp to={DIMENSIONS.length} />, hint: "scored against the JD" },
            { label: "Interview modes", value: <CountUp to={HIRE_MODES.length} />, hint: HIRE_MODES.map((m) => m.name).join(" · ") },
            { label: "Ways to start", value: <CountUp to={PLAN_OPTIONS.length} />, hint: PLAN_OPTIONS.map((p) => p.label).join(" · ") },
          ]}
        />
      </section>
    </div>
  );
}
