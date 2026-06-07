import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Briefcase, Building2, Building, Loader2 } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { cn } from "../lib/cn";

interface SolutionData {
  id: string;
  icon: string;
  audience: string;
  headline: string;
  blurb: string;
  challenges: string[];
  helps: string[];
  accent: "info" | "success" | "warning";
}

const iconMap: Record<string, any> = {
  Code2,
  Briefcase,
  Building2,
  Building,
};

export default function Solutions() {
  const [data, setData] = useState<SolutionData[]>([]);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("/solutions.json")
      .then((res) => {
        setData(res.data);
        if (res.data.length > 0) {
          setActiveTab(res.data[0].id);
        }
      })
      .catch((err) => console.error("Failed to load solutions data", err))
      .finally(() => setLoading(false));
  }, []);

  const activeData = data.find((d) => d.id === activeTab);

  return (
    <section id="solutions" className="relative border-t border-[hsl(var(--border))] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="outline" className="font-mono text-[11px] uppercase tracking-widest">
            Solutions
          </Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
            Solutions for every hiring team
          </h2>
          <p className="mt-4 text-[hsl(var(--muted-foreground))]">
            Whether you're a startup, agency or enterprise, PIE Hire adapts to your
            hiring challenges.
          </p>
        </div>

        <div className="mt-14">
          {loading ? (
            <div className="flex justify-center items-center min-h-[400px]">
              <Loader2 className="h-8 w-8 animate-spin text-[hsl(var(--muted-foreground))]" />
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Left Column: Vertical Tabs Navigation */}
              <div className="flex flex-col gap-2 lg:col-span-4">
                {data.map((s) => {
                  const Icon = iconMap[s.icon] || Building;
                  const isActive = activeTab === s.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setActiveTab(s.id)}
                      className={cn(
                        "group flex items-center gap-4 rounded-xl p-4 text-left transition-all duration-300",
                        isActive
                          ? "bg-[hsl(var(--secondary))] ring-1 ring-[hsl(var(--border))] shadow-sm"
                          : "hover:bg-[hsl(var(--secondary)/0.5)] opacity-70 hover:opacity-100"
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-all duration-300",
                          isActive
                            ? "border-[hsl(var(--border))] bg-background text-foreground"
                            : "border-transparent bg-transparent text-[hsl(var(--muted-foreground))] group-hover:text-foreground"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div
                          className={cn(
                            "font-semibold text-lg transition-colors",
                            isActive ? "text-foreground" : "text-[hsl(var(--muted-foreground))] group-hover:text-foreground"
                          )}
                        >
                          {s.audience}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Dynamic Content Panel */}
              <div className="lg:col-span-8 relative min-h-[420px]">
                <AnimatePresence mode="wait">
                  {activeData && (
                    <motion.div
                      key={activeData.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="h-full"
                    >
                      <Card className="h-full relative overflow-hidden bg-background">
                        <div
                          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl opacity-10 transition-colors duration-500"
                          style={{
                            backgroundColor: `hsl(var(--${activeData.accent}))`,
                          }}
                        />
                        <CardContent className="relative flex h-full flex-col p-6 sm:p-10">
                          <div className="mb-10 flex items-start gap-5">
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--secondary))] text-foreground">
                              {(() => {
                                const ActiveIcon = iconMap[activeData.icon] || Building;
                                return <ActiveIcon className="h-6 w-6" />;
                              })()}
                            </div>
                            <div>
                              <Badge variant={activeData.accent} className="font-mono mb-2">
                                {activeData.audience}
                              </Badge>
                              <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                                {activeData.headline}
                              </h3>
                              <p className="mt-3 text-base text-[hsl(var(--muted-foreground))]">
                                {activeData.blurb}
                              </p>
                            </div>
                          </div>

                          <div className="mt-auto grid gap-8 sm:grid-cols-2">
                            <div className="rounded-xl bg-[hsl(var(--destructive)/0.03)] border border-[hsl(var(--destructive)/0.1)] p-5">
                              <div className="mb-4 flex items-center gap-2">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--destructive)/0.15)] text-[11px] font-bold text-[hsl(var(--destructive))]">
                                  ×
                                </span>
                                <span className="font-mono text-[11px] uppercase tracking-widest text-[hsl(var(--destructive))] font-semibold">
                                  Common Challenges
                                </span>
                              </div>
                              <ul className="space-y-3 text-sm">
                                {activeData.challenges.map((c) => (
                                  <li key={c} className="flex items-start gap-2">
                                    <span className="text-[hsl(var(--muted-foreground))]">{c}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div className="rounded-xl bg-[hsl(var(--success)/0.03)] border border-[hsl(var(--success)/0.1)] p-5">
                              <div className="mb-4 flex items-center gap-2">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--success)/0.15)] text-[11px] font-bold text-[hsl(var(--success))]">
                                  ✓
                                </span>
                                <span className="font-mono text-[11px] uppercase tracking-widest text-[hsl(var(--success))] font-semibold">
                                  How PIE Hire Helps
                                </span>
                              </div>
                              <ul className="space-y-3 text-sm">
                                {activeData.helps.map((h) => (
                                  <li key={h} className="flex items-start gap-2">
                                    <span className="text-[hsl(var(--muted-foreground))]">{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
