import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Download, FileText, Shield, Target, TrendingUp, AlertTriangle, DollarSign, Globe, Users, MessageSquare, Lightbulb, Eye } from "lucide-react";
import { mockCandidates } from "@/data/mockCandidateData";
import RadarChart from "@/components/charts/RadarChart";
import GaugeChart from "@/components/charts/GaugeChart";
import DepthBar from "@/components/charts/DepthBar";
import RiskMeter from "@/components/charts/RiskMeter";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

export default function AnalysisReportPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const candidate = mockCandidates.find(c => c.id === id) || mockCandidates[0];
  const [activeTab, setActiveTab] = useState("overview");

  const radarData = [
    { subject: "Skill", score: candidate.skillIntelligence.score },
    { subject: "Authenticity", score: candidate.authenticity.score },
    { subject: "Stability", score: candidate.riskPrediction.score },
    { subject: "Negotiation", score: candidate.negotiation.score },
    { subject: "Market", score: candidate.market.score },
    { subject: "Role Fit", score: candidate.roleCompatibility.score },
  ];

  const d = candidate.hiringDecision;
  const rc = candidate.roleCompatibility;

  return (
    <div className="p-6 lg:p-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors">
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{candidate.candidate}</h1>
            <HiringClassificationBadge classification={d.classification} />
            <ConfidenceBadge confidence={candidate.overallConfidence} />
          </div>
          <p className="text-sm text-muted-foreground">{candidate.jd} · {candidate.date}</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground text-sm transition-colors">
          <Download className="h-4 w-4" /> Export Report
        </button>
      </div>

      {/* Decision Intelligence Banner */}
      <div className={`rounded-xl border-2 p-6 mb-6 ${
        d.classification === "Strong Hire" ? "border-success/30 bg-success/5" :
        d.classification === "Hire" ? "border-primary/30 bg-primary/5" :
        d.classification === "Risky Hire" ? "border-warning/30 bg-warning/5" :
        "border-destructive/30 bg-destructive/5"
      }`}>
        <div className="flex items-start gap-6">
          <HiringClassificationBadge classification={d.classification} size="lg" />
          <div className="flex-1 min-w-0">
            <p className="text-sm text-foreground leading-relaxed">{d.narrative}</p>
            <div className="flex flex-wrap gap-4 mt-4">
              <div className="text-center"><p className="text-2xl font-bold text-foreground">{d.successProbability}%</p><p className="text-xs text-muted-foreground">Success Prob.</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-foreground">{d.performanceBand}</p><p className="text-xs text-muted-foreground">Performance</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-foreground">{d.rampUpWeeks}w</p><p className="text-xs text-muted-foreground">Ramp-Up</p></div>
              <div className="text-center"><p className="text-2xl font-bold text-foreground">{d.retentionProbability}%</p><p className="text-xs text-muted-foreground">Retention</p></div>
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-secondary border border-border mb-6 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="skills" className="text-xs">Skill Intelligence</TabsTrigger>
          <TabsTrigger value="authenticity" className="text-xs">Authenticity</TabsTrigger>
          <TabsTrigger value="risk" className="text-xs">Risk Prediction</TabsTrigger>
          <TabsTrigger value="negotiation" className="text-xs">Negotiation Intel</TabsTrigger>
          <TabsTrigger value="market" className="text-xs">Market Intel</TabsTrigger>
          <TabsTrigger value="role" className="text-xs">Role Compatibility</TabsTrigger>
          <TabsTrigger value="recruiter" className="text-xs">Recruiter Insights</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Radar */}
            <div className="rounded-xl bg-card border border-border p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Brain className="h-4 w-4 text-primary" /> Intelligence Radar</h3>
              <RadarChart
                data={radarData}
                series={[{ dataKey: "score", name: candidate.candidate, color: "hsl(40 85% 55%)" }]}
                height={280}
              />
            </div>
            {/* Gauges */}
            <div className="rounded-xl bg-card border border-border p-6">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Target className="h-4 w-4 text-primary" /> Engine Scores</h3>
              <div className="grid grid-cols-3 gap-4">
                <GaugeChart value={candidate.skillIntelligence.score} label="Skill Intelligence" />
                <GaugeChart value={candidate.authenticity.score} label="Authenticity" />
                <GaugeChart value={candidate.riskPrediction.score} label="Stability" />
                <GaugeChart value={candidate.negotiation.score} label="Negotiation" />
                <GaugeChart value={candidate.market.score} label="Market Intel" />
                <GaugeChart value={candidate.roleCompatibility.score} label="Role Fit" />
              </div>
            </div>
          </div>

          {/* Key Reasons */}
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Lightbulb className="h-4 w-4 text-primary" /> Key Decision Factors</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {d.keyReasons.map((r, i) => (
                <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-secondary/50 border border-border">
                  <span className="text-primary font-bold text-sm mt-0.5">{i + 1}.</span>
                  <span className="text-sm text-foreground">{r}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Skill Intelligence */}
        <TabsContent value="skills" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><Brain className="h-4 w-4 text-primary" /> Skill Intelligence Engine</h3>
              <ConfidenceBadge confidence={candidate.skillIntelligence.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-4 italic">"{candidate.skillIntelligence.verdict}"</p>
            <div className="space-y-3">
              {candidate.skillIntelligence.skills.map((s) => (
                <DepthBar key={s.name} label={s.name} value={s.depth} level={s.level} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-card border border-border p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-success"></span> Hidden Strengths
              </h3>
              <ul className="space-y-2">
                {candidate.skillIntelligence.hiddenStrengths.map((s, i) => (
                  <li key={i} className="text-sm text-foreground flex items-start gap-2">
                    <span className="text-success mt-1">✦</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-card border border-border p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-destructive"></span> Missing Critical
              </h3>
              {candidate.skillIntelligence.missingCritical.length === 0 ? (
                <p className="text-sm text-success">No critical skill gaps identified ✓</p>
              ) : (
                <ul className="space-y-2">
                  {candidate.skillIntelligence.missingCritical.map((s, i) => (
                    <li key={i} className="text-sm text-foreground flex items-start gap-2">
                      <span className="text-destructive mt-1">⚠</span> {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Evidence */}
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Eye className="h-4 w-4 text-primary" /> Evidence & Signals</h3>
            <div className="space-y-3">
              {candidate.skillIntelligence.skills.map((s) => (
                <div key={s.name} className="p-3 rounded-lg bg-secondary/50 border border-border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">{s.name}</span>
                    <span className={`text-xs font-semibold ${
                      s.level === "Expert" ? "text-success" : s.level === "Advanced" ? "text-primary" : s.level === "Intermediate" ? "text-warning" : "text-destructive"
                    }`}>{s.level}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{s.evidence}</p>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Authenticity */}
        <TabsContent value="authenticity" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Authenticity Engine</h3>
              <ConfidenceBadge confidence={candidate.authenticity.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-4 italic">"{candidate.authenticity.verdict}"</p>
            <div className="flex items-center gap-6 mb-6">
              <GaugeChart value={candidate.authenticity.truthfulness} label="Truthfulness Score" size={140} />
              <div className="flex-1 space-y-2">
                {candidate.authenticity.details.map((d, i) => (
                  <p key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-muted-foreground">•</span> {d}</p>
                ))}
              </div>
            </div>
          </div>

          {candidate.authenticity.suspiciousFlags.length > 0 && (
            <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" /> Suspicious Flags</h3>
              <div className="space-y-3">
                {candidate.authenticity.suspiciousFlags.map((f, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      f.severity === "High" ? "bg-destructive/20 text-destructive" : f.severity === "Medium" ? "bg-warning/20 text-warning" : "bg-info/20 text-info"
                    }`}>{f.severity}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{f.section}</p>
                      <p className="text-xs text-muted-foreground">{f.issue}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3">Pattern Analysis</h3>
            <ul className="space-y-2">
              {candidate.authenticity.patterns.map((p, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-muted-foreground">→</span> {p}</li>
              ))}
            </ul>
          </div>
        </TabsContent>

        {/* Risk */}
        <TabsContent value="risk" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-primary" /> Risk Prediction Engine</h3>
              <ConfidenceBadge confidence={candidate.riskPrediction.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-6 italic">"{candidate.riskPrediction.verdict}"</p>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              <RiskMeter label="Joining Risk" value={candidate.riskPrediction.joiningRisk} />
              <RiskMeter label="Early Attrition" value={candidate.riskPrediction.earlyAttrition} />
              <RiskMeter label="Offer Drop" value={candidate.riskPrediction.offerDrop} />
              <RiskMeter label="Career Instability" value={candidate.riskPrediction.careerInstability} />
              <RiskMeter label="Cultural Mismatch" value={candidate.riskPrediction.culturalMismatch} />
            </div>
          </div>
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3">Interpretable Risk Signals</h3>
            <ul className="space-y-2">
              {candidate.riskPrediction.signals.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2 p-2 rounded-lg bg-secondary/50"><AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" /> {s}</li>
              ))}
            </ul>
          </div>
        </TabsContent>

        {/* Negotiation */}
        <TabsContent value="negotiation" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><DollarSign className="h-4 w-4 text-primary" /> Negotiation Intelligence</h3>
              <ConfidenceBadge confidence={candidate.negotiation.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-6 italic">"{candidate.negotiation.verdict}"</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <GaugeChart value={candidate.negotiation.acceptanceProbability} label="Acceptance Prob." size={110} />
              <GaugeChart value={candidate.negotiation.counterOfferChance} label="Counter-Offer Risk" size={110} />
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-secondary/50 border border-border">
                <p className="text-lg font-bold text-foreground">₹{(candidate.negotiation.expectedRange.min / 100000).toFixed(0)}L - ₹{(candidate.negotiation.expectedRange.max / 100000).toFixed(0)}L</p>
                <p className="text-xs text-muted-foreground">Expected Range</p>
              </div>
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-secondary/50 border border-border">
                <p className={`text-lg font-bold ${
                  candidate.negotiation.compensationAlignment === "Underpaid" ? "text-success" :
                  candidate.negotiation.compensationAlignment === "Market-Aligned" ? "text-primary" : "text-destructive"
                }`}>{candidate.negotiation.compensationAlignment}</p>
                <p className="text-xs text-muted-foreground">Comp. Alignment</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3">Negotiation Insights</h3>
            <ul className="space-y-2">
              {candidate.negotiation.insights.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-primary">💡</span> {s}</li>
              ))}
            </ul>
          </div>
        </TabsContent>

        {/* Market */}
        <TabsContent value="market" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Market Intelligence</h3>
              <ConfidenceBadge confidence={candidate.market.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-6 italic">"{candidate.market.verdict}"</p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <GaugeChart value={candidate.market.talentScarcity} label="Talent Scarcity" size={110} />
              <GaugeChart value={candidate.market.replacementDifficulty} label="Replace Difficulty" size={110} />
              <GaugeChart value={candidate.market.hiringCompetition} label="Hiring Competition" size={110} />
              <div className="flex flex-col items-center justify-center p-4 rounded-xl bg-secondary/50 border border-border">
                <TrendingUp className={`h-8 w-8 mb-1 ${candidate.market.demandTrend === "Rising" ? "text-success" : candidate.market.demandTrend === "Stable" ? "text-primary" : "text-destructive"}`} />
                <p className="text-lg font-bold text-foreground">{candidate.market.demandTrend}</p>
                <p className="text-xs text-muted-foreground">Demand Trend</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-3">Market Insights</h3>
            <ul className="space-y-2">
              {candidate.market.insights.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-info">📊</span> {s}</li>
              ))}
            </ul>
          </div>
        </TabsContent>

        {/* Role Compatibility */}
        <TabsContent value="role" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> Role Compatibility Engine</h3>
              <ConfidenceBadge confidence={rc.confidence} />
            </div>
            <p className="text-sm text-muted-foreground mb-2 italic">"{rc.verdict}"</p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <span className="text-sm font-semibold text-primary">{rc.profileType}</span>
            </div>

            <div className="space-y-4">
              {[
                { label: "Builder vs Maintainer", value: rc.builderVsMaintainer, left: "Maintainer", right: "Builder" },
                { label: "Execution vs Architect", value: rc.executionVsArchitect, left: "Execution", right: "Architect" },
                { label: "Startup vs Corporate", value: rc.startupVsCorporate, left: "Corporate", right: "Startup" },
                { label: "IC vs Manager", value: rc.icVsManager, left: "Manager", right: "IC" },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{item.left}</span>
                    <span>{item.right}</span>
                  </div>
                  <div className="h-3 rounded-full bg-secondary relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="h-full w-0.5 bg-border"></div>
                    </div>
                    <div
                      className="absolute top-0.5 h-2 w-2 rounded-full bg-primary shadow-[0_0_8px_hsl(40_85%_55%/0.5)] transition-all duration-700"
                      style={{ left: `calc(${item.value}% - 4px)` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6">
              <GaugeChart value={rc.ownershipCapacity} label="Ownership" size={100} />
              <GaugeChart value={rc.learningAgility} label="Learning Agility" size={100} />
              <GaugeChart value={rc.transitionSuccess} label="Transition Success" size={100} />
            </div>
          </div>
        </TabsContent>

        {/* Recruiter Insights */}
        <TabsContent value="recruiter" className="space-y-6">
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><MessageSquare className="h-4 w-4 text-primary" /> Hiring Strategy</h3>
            <p className="text-sm text-foreground bg-primary/5 border border-primary/20 rounded-lg p-4">{candidate.recruiterInsights.hiringStrategy}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl bg-card border border-border p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Target className="h-4 w-4 text-info" /> Probe in Interview</h3>
              <ul className="space-y-2">{candidate.recruiterInsights.probeInInterview.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-info">→</span> {s}</li>
              ))}</ul>
            </div>
            <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-destructive" /> Hidden Red Flags</h3>
              <ul className="space-y-2">{candidate.recruiterInsights.hiddenRedFlags.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-destructive">⚠</span> {s}</li>
              ))}</ul>
            </div>
            <div className="rounded-xl bg-success/5 border border-success/20 p-6">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Lightbulb className="h-4 w-4 text-success" /> Strengths to Bet On</h3>
              <ul className="space-y-2">{candidate.recruiterInsights.strengthsToBetOn.map((s, i) => (
                <li key={i} className="text-sm text-foreground flex items-start gap-2"><span className="text-success">★</span> {s}</li>
              ))}</ul>
            </div>
          </div>

          {/* Interview Questions */}
          <div className="rounded-xl bg-card border border-border p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> AI-Generated Interview Questions</h3>
            <div className="space-y-4">
              {candidate.recruiterInsights.interviewQuestions.map((q, i) => (
                <div key={i} className="p-4 rounded-lg bg-secondary/50 border border-border">
                  <p className="text-sm font-semibold text-foreground mb-1">Q{i + 1}: {q.question}</p>
                  <div className="flex gap-4 mt-2">
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground"><span className="font-semibold text-primary">Why ask:</span> {q.why}</p>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground"><span className="font-semibold text-warning">Probe for:</span> {q.probes}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
