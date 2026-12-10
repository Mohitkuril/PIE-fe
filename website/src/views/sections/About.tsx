import { ArrowRight } from "lucide-react";
import { HoverCard, Reveal } from "@/components/motion";
import { Section } from "@/components/site-chrome";

const PRODUCTS = [
  { name: "PIE", full: "Plutus Intelligence Engine", to: "/#pie", copy: "Reads a job description and every CV against it, scores each candidate on six dimensions and shows the evidence." },
  { name: "Hire", full: "AI interview and recruitment pipeline", to: "/#hire", copy: "Runs the first round: adaptive interview, coding and voice rounds, integrity checks and a built-in pipeline." },
];

export function About() {
  return (
    <Section id="about" index="01" eyebrow="What is PieHire" title="One platform for deciding who to hire." copy="Two products on one login. Pick one, or both.">
      <Reveal as="ul" stagger className="grid gap-px overflow-hidden rounded-card border border-border bg-border md:grid-cols-2">
        {PRODUCTS.map((p) => (
          <li key={p.name} className="bg-card">
            <HoverCard className="h-full p-6 sm:p-8">
            <p className="label-mono text-muted-foreground">{p.full}</p>
            <h3 className="mt-3 font-display text-3xl font-semibold text-foreground">{p.name}</h3>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{p.copy}</p>
            <a href={p.to} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline">
              Read about {p.name} <ArrowRight className="size-4 text-primary transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </a>
            </HoverCard>
          </li>
        ))}
      </Reveal>
    </Section>
  );
}
