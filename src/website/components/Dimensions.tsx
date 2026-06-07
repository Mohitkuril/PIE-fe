import {
  Brain,
  ShieldCheck,
  AlertTriangle,
  Handshake,
  LineChart,
  Target,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { Badge } from "./ui/Badge";

const dimensions = [
  {
    icon: Brain,
    title: "Skill Intelligence",
    desc: "Analyse technical expertise, project complexity and professional capabilities directly from the candidate profile.",
    accent: "info" as const,
    tag: "Depth scoring",
  },
  {
    icon: ShieldCheck,
    title: "Authenticity Analysis",
    desc: "Evaluate profile consistency and surface discrepancies between resume, LinkedIn and public footprint.",
    accent: "success" as const,
    tag: "Cross-source",
  },
  {
    icon: AlertTriangle,
    title: "Risk Assessment",
    desc: "Quantify hiring and retention risk with signals on stability, tenure patterns and team alignment.",
    accent: "warning" as const,
    tag: "Retention",
  },
  {
    icon: Handshake,
    title: "Negotiation Intelligence",
    desc: "Understand compensation expectations and hiring dynamics so you can shape a stronger offer the first time.",
    accent: "info" as const,
    tag: "Offer strategy",
  },
  {
    icon: LineChart,
    title: "Market Intelligence",
    desc: "Talent market trends, role scarcity and competitive context to benchmark every candidate in real time.",
    accent: "success" as const,
    tag: "Benchmarks",
  },
  {
    icon: Target,
    title: "Role Compatibility",
    desc: "Evaluate fit for the specific role, the team you're building and your organisational culture.",
    accent: "warning" as const,
    tag: "Fit score",
  },
];

export default function Dimensions() {
  return (
    <section id="dimensions" className="relative border-t border-[hsl(var(--border))] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="outline" className="font-mono text-[11px] uppercase tracking-widest">
            Six dimensions
          </Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            From a single resume,{" "}
            <span className="text-[hsl(var(--muted-foreground))]">six layers of insight.</span>
          </h2>
          <p className="mt-4 text-[hsl(var(--muted-foreground))]">
            Drop a CV. Our AI extracts evidence, scores it across six calibrated dimensions, and shows
            the reasoning — no opaque verdicts.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {dimensions.map((d, i) => {
            const Icon = d.icon;
            return (
              <Card
                key={d.title}
                className="group pie-anim-slide-up relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-[hsl(var(--foreground)/0.25)] hover:shadow-lg"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[hsl(var(--info)/0.08)] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
                <CardContent className="relative flex flex-col gap-4 p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] border border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant={d.accent} className="font-mono">{d.tag}</Badge>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{d.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {d.desc}
                    </p>
                  </div>
                  <a
                    href="#"
                    className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-[hsl(var(--foreground))] opacity-80 transition-opacity hover:opacity-100"
                  >
                    Learn more
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
