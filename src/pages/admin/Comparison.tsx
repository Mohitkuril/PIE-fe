import { useState } from "react";
import { mockCandidates } from "@/data/mockCandidateData";
import RadarChart from "@/components/charts/RadarChart";
import GaugeChart from "@/components/charts/GaugeChart";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";
import { Users, GitCompare, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const COLORS = ["hsl(40 85% 55%)", "hsl(210 80% 55%)", "hsl(142 70% 45%)", "hsl(0 72% 51%)"];

export default function ComparisonPage() {
  const [selected, setSelected] = useState<string[]>(["c1", "c3"]);
  const navigate = useNavigate();

  const toggleCandidate = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const selectedCandidates = mockCandidates.filter((c) => selected.includes(c.id));

  const radarData = [
    "Skill", "Authenticity", "Stability", "Negotiation", "Market", "Role Fit"
  ].map((subject) => {
    const point: any = { subject };
    selectedCandidates.forEach((c) => {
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
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <GitCompare className="h-7 w-7 text-primary" /> Candidate Comparison
        </h1>
        <p className="text-muted-foreground mt-1">Scientific side-by-side hiring intelligence</p>
      </div>

      {/* Selector */}
      <div className="flex flex-wrap gap-2 mb-6">
        {mockCandidates.map((c) => (
          <button
            key={c.id}
            onClick={() => toggleCandidate(c.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
              selected.includes(c.id)
                ? "bg-primary/10 border-primary/30 text-primary"
                : "bg-secondary border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.candidate}
          </button>
        ))}
        <span className="text-xs text-muted-foreground self-center ml-2">Select 2-4 candidates</span>
      </div>

      {selectedCandidates.length >= 2 && (
        <div className="space-y-6">
          {/* Radar Comparison */}
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-4">Intelligence Radar Overlay</h3>
            <RadarChart data={radarData} series={radarSeries} height={350} />
          </div>

          {/* Side by Side Cards */}
          <div className={`grid gap-4`} style={{ gridTemplateColumns: `repeat(${selectedCandidates.length}, 1fr)` }}>
            {selectedCandidates.map((c, i) => (
              <div
                key={c.id}
                className="rounded-xl bg-card border border-border p-5 hover:border-primary/20 transition-all cursor-pointer"
                onClick={() => navigate(`/admin/report/${c.id}`)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground text-sm" style={{ color: COLORS[i] }}>{c.candidate}</h3>
                  <HiringClassificationBadge classification={c.hiringDecision.classification} />
                </div>

                <div className="flex items-center gap-3 mb-4">
                  <div className="text-3xl font-bold text-foreground">{c.overallScore}</div>
                  <ConfidenceBadge confidence={c.overallConfidence} />
                </div>

                <div className="space-y-2 mb-4">
                  {[
                    { label: "Skill", val: c.skillIntelligence.score },
                    { label: "Authenticity", val: c.authenticity.score },
                    { label: "Stability", val: c.riskPrediction.score },
                    { label: "Negotiation", val: c.negotiation.score },
                    { label: "Market", val: c.market.score },
                    { label: "Role Fit", val: c.roleCompatibility.score },
                  ].map((e) => (
                    <div key={e.label}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-muted-foreground">{e.label}</span>
                        <span className="font-mono text-foreground">{e.val}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${
                          e.val >= 80 ? "bg-success" : e.val >= 60 ? "bg-primary" : "bg-destructive"
                        }`} style={{ width: `${e.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-3 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Success Prob.</span>
                    <span className="font-semibold text-foreground">{c.hiringDecision.successProbability}%</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Performance</span>
                    <span className="font-semibold text-foreground">{c.hiringDecision.performanceBand}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Ramp-Up</span>
                    <span className="font-semibold text-foreground">{c.hiringDecision.rampUpWeeks} weeks</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Retention</span>
                    <span className="font-semibold text-foreground">{c.hiringDecision.retentionProbability}%</span>
                  </div>
                </div>

                <button className="mt-3 w-full flex items-center justify-center gap-1 text-xs text-primary hover:underline">
                  Full Report <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Decision Summary */}
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-4">Comparative Decision Summary</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-3 py-2 text-xs text-muted-foreground uppercase">Metric</th>
                    {selectedCandidates.map((c, i) => (
                      <th key={c.id} className="text-center px-3 py-2 text-xs uppercase" style={{ color: COLORS[i] }}>{c.candidate}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { metric: "Overall Score", key: "overallScore" },
                    { metric: "Classification", key: "classification" },
                    { metric: "Success %", key: "successProbability" },
                    { metric: "Performance Band", key: "performanceBand" },
                    { metric: "Ramp-Up (weeks)", key: "rampUpWeeks" },
                    { metric: "Retention %", key: "retentionProbability" },
                    { metric: "Authenticity", key: "truthfulness" },
                  ].map((row) => (
                    <tr key={row.metric} className="border-b border-border">
                      <td className="px-3 py-2 text-muted-foreground">{row.metric}</td>
                      {selectedCandidates.map((c) => {
                        const val =
                          row.key === "overallScore" ? c.overallScore :
                          row.key === "classification" ? c.hiringDecision.classification :
                          row.key === "successProbability" ? c.hiringDecision.successProbability + "%" :
                          row.key === "performanceBand" ? c.hiringDecision.performanceBand :
                          row.key === "rampUpWeeks" ? c.hiringDecision.rampUpWeeks :
                          row.key === "retentionProbability" ? c.hiringDecision.retentionProbability + "%" :
                          c.authenticity.truthfulness + "%";
                        return (
                          <td key={c.id} className="text-center px-3 py-2 font-medium text-foreground">{val}</td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
