import { useState, useMemo } from "react";
import { mockCandidates } from "@/data/mockCandidateData";
import RadarChart from "@/components/charts/RadarChart";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";
import { GitCompare, ArrowRight, Search, X, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

const COLORS = ["hsl(222 47% 11%)", "hsl(217 91% 60%)", "hsl(142 71% 45%)", "hsl(0 84% 60%)"];

export default function ComparisonPage() {
  const [selected, setSelected] = useState<string[]>(["c1", "c3"]);
  const [search, setSearch] = useState("");
  const [showSelector, setShowSelector] = useState(false);
  const navigate = useNavigate();

  const filteredCandidates = useMemo(() => {
    if (!search) return mockCandidates;
    const q = search.toLowerCase();
    return mockCandidates.filter(c =>
      c.candidate.toLowerCase().includes(q) ||
      c.jd.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  }, [search]);

  const toggleCandidate = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const selectedCandidates = mockCandidates.filter(c => selected.includes(c.id));

  const radarData = [
    "Skill", "Authenticity", "Stability", "Negotiation", "Market", "Role Fit"
  ].map(subject => {
    const point: any = { subject };
    selectedCandidates.forEach(c => {
      point[c.candidate] =
        subject === "Skill" ? c.skillIntelligence.score :
        subject === "Authenticity" ? c.authenticity.score :
        subject === "Stability" ? c.riskPrediction.score :
        subject === "Negotiation" ? c.negotiation.score :
        subject === "Market" ? c.market.score :
        c.roleCompatibility.score;
    });
    return point;
  });

  const radarSeries = selectedCandidates.map((c, i) => ({
    dataKey: c.candidate,
    name: c.candidate,
    color: COLORS[i],
    fillOpacity: 0.1,
  }));

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
            <GitCompare className="h-5 w-5 text-primary" /> Candidate Comparison
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Compare up to 4 candidates side-by-side</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowSelector(!showSelector)}
          className="gap-1.5 text-xs"
        >
          <span>{selected.length} selected</span>
          <ChevronDown className={`h-3 w-3 transition-transform ${showSelector ? "rotate-180" : ""}`} />
        </Button>
      </div>

      {/* Candidate selector panel */}
      {showSelector && (
        <Card className="mb-4 animate-fade-in">
          <CardContent className="p-3">
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search candidates..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <X className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
            <ScrollArea className="max-h-48">
              <div className="space-y-1">
                {filteredCandidates.map(c => (
                  <button
                    key={c.id}
                    onClick={() => toggleCandidate(c.id)}
                    disabled={!selected.includes(c.id) && selected.length >= 4}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-left transition-all text-xs ${
                      selected.includes(c.id)
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-secondary text-foreground disabled:opacity-40"
                    }`}
                  >
                    <span className="font-medium flex-1">{c.candidate}</span>
                    <span className="text-[10px] opacity-70">{c.jd}</span>
                    <span className="font-mono text-[10px]">{c.overallScore}</span>
                  </button>
                ))}
                {filteredCandidates.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">No candidates found</p>
                )}
              </div>
            </ScrollArea>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              {selected.length}/4 selected · {mockCandidates.length} total candidates
            </p>
          </CardContent>
        </Card>
      )}

      {/* Selected chips */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {selectedCandidates.map((c, i) => (
          <Badge
            key={c.id}
            variant="outline"
            className="gap-1 cursor-pointer hover:bg-secondary"
            onClick={() => toggleCandidate(c.id)}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
            {c.candidate}
            <X className="h-2.5 w-2.5 ml-0.5" />
          </Badge>
        ))}
        {selected.length < 2 && (
          <span className="text-xs text-muted-foreground self-center ml-1">Select at least 2 candidates</span>
        )}
      </div>

      {selectedCandidates.length >= 2 && (
        <div className="space-y-4">
          {/* Radar */}
          <Card>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm">Intelligence Radar</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <RadarChart data={radarData} series={radarSeries} height={300} />
            </CardContent>
          </Card>

          {/* Candidate cards */}
          <div className={`grid gap-3`} style={{ gridTemplateColumns: `repeat(${selectedCandidates.length}, 1fr)` }}>
            {selectedCandidates.map((c, i) => (
              <Card
                key={c.id}
                className="cursor-pointer hover:shadow-sm transition-all"
                onClick={() => {
                  const jdId = c.job_description_id || c.job_description?.id;
                  navigate(`/admin/report/${c.id}${jdId ? '?jd=' + jdId : ''}`);
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold" style={{ color: COLORS[i] }}>{c.candidate}</h3>
                    <HiringClassificationBadge classification={c.hiringDecision.classification} />
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl font-bold text-foreground">{c.overallScore}</span>
                    <ConfidenceBadge confidence={c.overallConfidence} />
                  </div>

                  <div className="space-y-1.5 mb-3">
                    {[
                      { label: "Skill", val: c.skillIntelligence.score },
                      { label: "Auth", val: c.authenticity.score },
                      { label: "Stability", val: c.riskPrediction.score },
                      { label: "Negotiate", val: c.negotiation.score },
                      { label: "Market", val: c.market.score },
                      { label: "Role Fit", val: c.roleCompatibility.score },
                    ].map(e => (
                      <div key={e.label}>
                        <div className="flex justify-between text-[10px] mb-0.5">
                          <span className="text-muted-foreground">{e.label}</span>
                          <span className="font-mono text-foreground">{e.val}</span>
                        </div>
                        <div className="h-1 rounded-full bg-secondary overflow-hidden">
                          <div className={`h-full rounded-full ${
                            e.val >= 80 ? "bg-success" : e.val >= 60 ? "bg-primary" : "bg-destructive"
                          }`} style={{ width: `${e.val}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-2 space-y-1">
                    {[
                      { l: "Success", v: `${c.hiringDecision.successProbability}%` },
                      { l: "Perf.", v: c.hiringDecision.performanceBand },
                      { l: "Ramp", v: `${c.hiringDecision.rampUpWeeks}w` },
                      { l: "Retain", v: `${c.hiringDecision.retentionProbability}%` },
                    ].map(r => (
                      <div key={r.l} className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">{r.l}</span>
                        <span className="font-medium text-foreground">{r.v}</span>
                      </div>
                    ))}
                  </div>

                  <button className="mt-2 w-full flex items-center justify-center gap-1 text-[10px] text-primary hover:underline">
                    Full Report <ArrowRight className="h-2.5 w-2.5" />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison table */}
          <Card>
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-sm">Decision Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-2 py-1.5 text-muted-foreground font-medium">Metric</th>
                      {selectedCandidates.map((c, i) => (
                        <th key={c.id} className="text-center px-2 py-1.5 font-medium" style={{ color: COLORS[i] }}>{c.candidate}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { metric: "Overall", key: "overallScore" },
                      { metric: "Classification", key: "classification" },
                      { metric: "Success %", key: "successProbability" },
                      { metric: "Performance", key: "performanceBand" },
                      { metric: "Ramp-Up", key: "rampUpWeeks" },
                      { metric: "Retention %", key: "retentionProbability" },
                      { metric: "Truthfulness", key: "truthfulness" },
                    ].map(row => (
                      <tr key={row.metric} className="border-b border-border last:border-0">
                        <td className="px-2 py-1.5 text-muted-foreground">{row.metric}</td>
                        {selectedCandidates.map(c => {
                          const val =
                            row.key === "overallScore" ? c.overallScore :
                            row.key === "classification" ? c.hiringDecision.classification :
                            row.key === "successProbability" ? c.hiringDecision.successProbability + "%" :
                            row.key === "performanceBand" ? c.hiringDecision.performanceBand :
                            row.key === "rampUpWeeks" ? c.hiringDecision.rampUpWeeks + "w" :
                            row.key === "retentionProbability" ? c.hiringDecision.retentionProbability + "%" :
                            c.authenticity.truthfulness + "%";
                          return (
                            <td key={c.id} className="text-center px-2 py-1.5 font-medium text-foreground">{val}</td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
