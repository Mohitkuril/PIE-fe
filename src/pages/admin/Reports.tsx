import { BarChart3, Download, Eye, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockCandidates } from "@/data/mockCandidateData";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";

export default function ReportsPage() {
  const navigate = useNavigate();

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Intelligence Reports</h1>
        <p className="text-muted-foreground mt-1">Deep hiring intelligence reports with AI decision support</p>
      </div>

      <div className="space-y-4">
        {mockCandidates.map((r) => (
          <div
            key={r.id}
            onClick={() => navigate(`/admin/report/${r.id}`)}
            className="rounded-xl bg-card border border-border p-6 hover:border-primary/20 transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-foreground">{r.candidate}</h3>
                  <HiringClassificationBadge classification={r.hiringDecision.classification} />
                  <ConfidenceBadge confidence={r.overallConfidence} />
                </div>
                <p className="text-sm text-muted-foreground mt-1">{r.jd} · {r.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className={`text-3xl font-bold ${
                  r.overallScore >= 80 ? "text-success" : r.overallScore >= 65 ? "text-primary" : "text-destructive"
                }`}>
                  {r.overallScore}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* Engine scores */}
            <div className="grid grid-cols-6 gap-3">
              {[
                { label: "Skill Intel", val: r.skillIntelligence.score },
                { label: "Authenticity", val: r.authenticity.score },
                { label: "Risk/Stability", val: r.riskPrediction.score },
                { label: "Negotiation", val: r.negotiation.score },
                { label: "Market Intel", val: r.market.score },
                { label: "Role Fit", val: r.roleCompatibility.score },
              ].map((e) => (
                <div key={e.label} className="text-center">
                  <div className="h-2 rounded-full bg-secondary overflow-hidden mb-1">
                    <div
                      className={`h-full rounded-full transition-all ${
                        e.val >= 80 ? "bg-success" : e.val >= 60 ? "bg-primary" : "bg-destructive"
                      }`}
                      style={{ width: `${e.val}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{e.label}</p>
                  <p className="text-xs font-medium text-foreground">{e.val}%</p>
                </div>
              ))}
            </div>

            {/* Decision summary */}
            <div className="mt-3 pt-3 border-t border-border flex items-center gap-6 text-xs text-muted-foreground">
              <span>Success: <strong className="text-foreground">{r.hiringDecision.successProbability}%</strong></span>
              <span>Performance: <strong className="text-foreground">{r.hiringDecision.performanceBand}</strong></span>
              <span>Ramp-Up: <strong className="text-foreground">{r.hiringDecision.rampUpWeeks}w</strong></span>
              <span>Retention: <strong className="text-foreground">{r.hiringDecision.retentionProbability}%</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
