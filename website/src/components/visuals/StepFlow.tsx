import type { Icon } from "./shared";
import { HoverCard, Reveal } from "../motion";
import { cn } from "@pie/ui";

export type FlowStep = { icon: Icon; title: string; copy: string };

/**
 * Numbered steps joined by a line: a vertical timeline on phones, a row of cards from `md`.
 * Icon, title and one line of copy each, instead of paragraphs.
 */
export function StepFlow({ steps }: { steps: FlowStep[] }) {
  return (
    <Reveal as="ol" stagger className="relative grid gap-4 md:grid-cols-4 md:gap-5">
      <span className="absolute left-6 top-6 bottom-6 w-px bg-border md:left-8 md:right-8 md:top-11 md:bottom-auto md:h-px md:w-auto" aria-hidden="true" />
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-4 md:flex-col md:gap-0">
          <span className={cn("relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-background font-display text-sm font-semibold text-foreground md:mb-5")}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <HoverCard className="flex-1 rounded-card border border-border bg-card p-5">
            <s.icon className="size-5 text-primary" aria-hidden="true" />
            <h4 className="mt-3 font-display text-base font-semibold text-foreground">{s.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.copy}</p>
          </HoverCard>
        </li>
      ))}
    </Reveal>
  );
}
