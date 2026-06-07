import { useMemo, useState } from "react";
import { GitCompareArrows, Check } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { cn } from "../lib/cn";

type Candidate = {
  id: string;
  name: string;
  role: string;
  initials: string;
  accent: string;
  scores: Record<string, number>;
};

const dims = [
  { key: "skill", label: "Skill Intelligence" },
  { key: "authenticity", label: "Authenticity" },
  { key: "risk", label: "Risk (lower better)" },
  { key: "negotiation", label: "Negotiation" },
  { key: "market", label: "Market Fit" },
  { key: "role", label: "Role Compatibility" },
];

const candidates: Candidate[] = [
  {
    id: "a",
    name: "Aarav Mehta",
    role: "Senior Backend Engineer",
    initials: "AM",
    accent: "from-blue-500/40 to-blue-500/0",
    scores: { skill: 92, authenticity: 88, risk: 24, negotiation: 71, market: 84, role: 90 },
  },
  {
    id: "b",
    name: "Priya Shah",
    role: "Staff Software Engineer",
    initials: "PS",
    accent: "from-emerald-500/40 to-emerald-500/0",
    scores: { skill: 95, authenticity: 91, risk: 18, negotiation: 64, market: 88, role: 87 },
  },
  {
    id: "c",
    name: "Rohit Singh",
    role: "Senior Full-Stack",
    initials: "RS",
    accent: "from-amber-500/40 to-amber-500/0",
    scores: { skill: 81, authenticity: 79, risk: 36, negotiation: 78, market: 76, role: 83 },
  },
];

function scoreColor(key: string, v: number) {
  if (key === "risk") {
    if (v <= 25) return "text-[hsl(var(--success))]";
    if (v <= 45) return "text-[hsl(var(--warning))]";
    return "text-[hsl(var(--destructive))]";
  }
  if (v >= 85) return "text-[hsl(var(--success))]";
  if (v >= 70) return "text-[hsl(var(--info))]";
  return "text-[hsl(var(--muted-foreground))]";
}

export default function Comparison() {
  const [selected, setSelected] = useState<string[]>(["a", "b"]);

  const compared = useMemo(
    () => candidates.filter((c) => selected.includes(c.id)),
    [selected],
  );

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id].slice(-3),
    );
  }

  return (
    <section id="compare" className="relative border-t border-[hsl(var(--border))] py-24 sm:py-32">
      <div className="absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_top,hsl(var(--info)/0.08),transparent_60%)]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <Badge variant="outline" className="font-mono text-[11px] uppercase tracking-widest">
              Compare
            </Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Side-by-side, across all six dimensions.
            </h2>
            <p className="mt-4 text-[hsl(var(--muted-foreground))]">
              Pick any two or three candidates and see who actually fits the role —
              not just who looked best in the interview. Each dimension is
              explainable, traceable to source evidence, and exportable.
            </p>

            <div className="mt-8 space-y-2">
              {candidates.map((c) => {
                const active = selected.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggle(c.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-[var(--radius)] border px-3 py-2.5 text-left transition-all",
                      active
                        ? "border-[hsl(var(--foreground))] bg-[hsl(var(--accent))]"
                        : "border-[hsl(var(--border))] hover:border-[hsl(var(--foreground)/0.4)]",
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br font-mono text-sm font-semibold",
                        c.accent,
                      )}
                    >
                      {c.initials}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{c.name}</div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))]">{c.role}</div>
                    </div>
                    {active && (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <Card className="lg:col-span-8">
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-6 py-4">
                <div className="flex items-center gap-2">
                  <GitCompareArrows className="h-4 w-4" />
                  <span className="font-mono text-xs uppercase tracking-widest text-[hsl(var(--muted-foreground))]">
                    candidate.compare
                  </span>
                </div>
                <Badge variant="muted" className="font-mono">{compared.length} selected</Badge>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[hsl(var(--border))] text-left text-xs uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                      <th className="px-6 py-3 font-medium">Dimension</th>
                      {compared.map((c) => (
                        <th key={c.id} className="px-4 py-3 font-medium">{c.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dims.map((d, di) => {
                      const values = compared.map((c) => c.scores[d.key]);
                      const best = d.key === "risk" ? Math.min(...values) : Math.max(...values);
                      return (
                        <tr
                          key={d.key}
                          className={cn(
                            "border-b border-[hsl(var(--border))] last:border-b-0",
                            di % 2 === 1 && "bg-[hsl(var(--muted)/0.4)]",
                          )}
                        >
                          <td className="px-6 py-4 font-medium">{d.label}</td>
                          {compared.map((c) => {
                            const v = c.scores[d.key];
                            const isBest = v === best;
                            return (
                              <td key={c.id} className="px-4 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-[hsl(var(--muted))]">
                                    <div
                                      className={cn(
                                        "absolute inset-y-0 left-0 rounded-full",
                                        d.key === "risk"
                                          ? v <= 25
                                            ? "bg-[hsl(var(--success))]"
                                            : v <= 45
                                            ? "bg-[hsl(var(--warning))]"
                                            : "bg-[hsl(var(--destructive))]"
                                          : "bg-[hsl(var(--info))]",
                                      )}
                                      style={{ width: `${v}%` }}
                                    />
                                  </div>
                                  <span className={cn("font-mono text-sm font-medium tabular-nums", scoreColor(d.key, v))}>
                                    {v}
                                  </span>
                                  {isBest && (
                                    <Badge variant="success" className="text-[10px]">best</Badge>
                                  )}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between border-t border-[hsl(var(--border))] px-6 py-3 text-xs text-[hsl(var(--muted-foreground))]">
                <span className="font-mono">Updated 6m ago • model v2.3</span>
                <span>Click candidates on the left to swap them in/out.</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
