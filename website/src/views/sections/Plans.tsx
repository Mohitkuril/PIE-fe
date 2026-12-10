import { Check } from "lucide-react";
import { HoverCard, Reveal } from "@/components/motion";
import { PrimaryLink, SecondaryLink, Section } from "@/components/site-chrome";
import { PLAN_OPTIONS } from "../content";

/** The three product scopes a plan can have, each with a way in at /login. */
export function Plans() {
  return (
    <Section id="plans" index="05" eyebrow="Choose what you need" title="PIE, Hire, or PieHire." copy="Start with the part you need. Your Admin can ask for a change from the Subscriptions page at any time.">
      <Reveal as="ul" stagger className="grid gap-4 lg:grid-cols-3">
        {PLAN_OPTIONS.map((p) => (
          <li key={p.scope}>
            <HoverCard tilt className="flex h-full flex-col rounded-card border border-border bg-card p-6 sm:p-8">
            <h3 className="font-display text-2xl font-semibold text-foreground">{p.label}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.summary}</p>
            <ul className="mt-6 space-y-2.5 border-t border-border pt-6">
              {p.includes.map((i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" /> {i}
                </li>
              ))}
            </ul>
            <p className="label-mono mt-6 text-muted-foreground">Credits: {p.credits.join(" · ")}</p>
            <div className="mt-6 flex-1" />
            {p.scope === "BOTH"
              ? <PrimaryLink to="/login">Get started with {p.label}</PrimaryLink>
              : <SecondaryLink to="/login">Get started with {p.label}</SecondaryLink>}
            </HoverCard>
          </li>
        ))}
      </Reveal>
      <p className="mt-6 text-sm text-muted-foreground">
        Plan pricing and credit allowances are set per plan, so none are listed here. <a href="/#contact" className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">Ask us</a> and we'll send the details.
      </p>
    </Section>
  );
}
