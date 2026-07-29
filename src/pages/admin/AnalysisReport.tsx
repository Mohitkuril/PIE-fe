import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, Brain, Download, FileText, Shield, Target, TrendingUp, AlertTriangle, DollarSign, Globe, Users, MessageSquare, Lightbulb, Eye, ChevronRight, Loader2, Briefcase, History, Award, FolderGit2 } from "lucide-react";
import RadarChart from "@/components/charts/RadarChart";
import GaugeChart from "@/components/charts/GaugeChart";
import DepthBar from "@/components/charts/DepthBar";
import RiskMeter from "@/components/charts/RiskMeter";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";

const ENGINES = [
  { id: "overview", label: "Overview", icon: Brain },
  { id: "skills", label: "Skills", icon: Target },
  { id: "career", label: "Career & Timeline", icon: Briefcase },
  { id: "authenticity", label: "Authenticity", icon: Shield },
  { id: "risk", label: "Risk", icon: AlertTriangle },
  { id: "negotiation", label: "Negotiation", icon: DollarSign },
  { id: "role", label: "Role Fit", icon: Users },
  { id: "recruiter", label: "Recruiter", icon: MessageSquare },
] as const;

export default function AnalysisReportPage() {
  const { id, jdId: pathJdId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jdId = pathJdId || searchParams.get("jd");
  const [activeTab, setActiveTab] = useState("overview");
  const { user } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["report-comparison", id, jdId],
    queryFn: async () => {
      let activeJdId = Number(jdId);
      if (!activeJdId || user?.role === "super_admin") {
        const companyId = searchParams.get("company_id");
        const extraParams = user?.role === "super_admin" ? {
           analysis_id: Number(id),
           job_description_id: activeJdId || undefined,
           company_id: companyId ? Number(companyId) : undefined
        } : undefined;
        
        const res = await adminApi.getAnalyses(1, 100, undefined, extraParams);
        const list = res?.data?.items || res?.data?.results || [];
        const found = list.find((item: any) => Number(item.id) === Number(id));
        if (found) {
          return { data: { candidates: [found] } };
        }
      }
      if (!activeJdId) {
        throw new Error("Job Description ID not found");
      }
      return adminApi.getComparison({
        job_description_id: activeJdId,
        analysis_request_ids: [Number(id)],
      });
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
        <p className="text-sm text-muted-foreground">Loading analysis report...</p>
      </div>
    );
  }

  const compData = data?.data || data || {};
  const analyses = compData.candidates || compData.analyses || compData.items || (Array.isArray(compData) ? compData : []);
  const analysis = analyses[0];

  if (isError || !analysis) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8">
        <AlertTriangle className="h-8 w-8 text-destructive mb-2" />
        <p className="text-sm text-foreground font-semibold">Failed to load report</p>
        <p className="text-xs text-muted-foreground mt-1">Please check if the URL parameters are correct or try again.</p>
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="mt-4">
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Go Back
        </Button>
      </div>
    );
  }

  let raw_json = analysis.raw_json || {};
  if (typeof raw_json === "string") {
    try {
      raw_json = JSON.parse(raw_json);
    } catch (e) {
      console.error("Failed to parse raw_json string", e);
      raw_json = {};
    }
  }

  // Merge variants for each engine
  const optData = analysis.optional_data || {};
  const globalContext = raw_json.global_context || optData.global_context || {};
  const snapshotObj = raw_json.candidate_snapshot || optData.candidate_snapshot || {};

  const overviewObj = {
    ...(raw_json.Overview || {}),
    ...(raw_json.overview || {}),
    ...(optData.overview || {}),
  };
  
  const skillsObj = {
    ...(raw_json["Skills Intelligence"] || {}),
    ...(raw_json.skillsIntelligence || {}),
    ...(raw_json.skills_intelligence || {}),
    ...(raw_json.skills_competencies || {}),
    ...(optData.skills_intelligence || {}),
    ...(optData.skillsIntelligence || {}),
    ...(optData.skills_competencies || {}),
  };

  const careerObj = {
    ...(raw_json.career_analysis || {}),
    ...(raw_json["Career Analysis"] || {}),
    ...(raw_json.careerAnalysis || {}),
    ...(optData.career_analysis || {}),
  };

  const authObj = {
    ...(raw_json["Authenticity Engine"] || {}),
    ...(raw_json.authenticityEngine || {}),
    ...(raw_json.authenticity_engine || {}),
    ...(optData.authenticity_engine || {}),
    ...(optData.authenticityEngine || {}),
  };

  const riskObj = {
    ...(raw_json["Risk Prediction"] || {}),
    ...(raw_json.riskPrediction || {}),
    ...(raw_json.risk_prediction || {}),
    ...(optData.risk_prediction || {}),
    ...(optData.riskPrediction || {}),
  };

  const roleObj = {
    ...(raw_json["Role Fit"] || {}),
    ...(raw_json.role_fit || {}),
    ...(raw_json.roleCompatibility || {}),
    ...(raw_json.role_compatibility || {}),
    ...(raw_json.role_fit_data || {}),
    ...(raw_json.role_fit_potential || {}),
    ...(optData.role_compatibility || {}),
    ...(optData.roleCompatibility || {}),
    ...(optData.role_fit || {}),
  };

  const negotiationObj = {
    ...(raw_json["Negotiation Intelligence"] || {}),
    ...(raw_json.negotiationIntelligence || {}),
    ...(raw_json.negotiation_intelligence || {}),
    ...(optData.negotiation_intelligence || {}),
    ...(optData.negotiationIntelligence || {}),
  };

  const marketObj = {
    ...(raw_json["Market Intelligence"] || {}),
    ...(raw_json.marketIntelligence || {}),
    ...(raw_json.market_intelligence || {}),
    ...(optData.market_intelligence || {}),
    ...(optData.marketIntelligence || {}),
  };

  const recruiterObj = {
    ...(raw_json["Recruiter Strategy"] || {}),
    ...(raw_json.recruiterStrategy || {}),
    ...(raw_json.recruiter_strategy || {}),
    ...(optData.recruiter_strategy || {}),
    ...(optData.recruiterStrategy || {}),
  };

  let name = analysis.candidate_name || analysis.candidate || globalContext.candidate_name;
  if (!name && analysis.resume_file_name) {
    const base = analysis.resume_file_name.split("_")[0];
    name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
  }
  if (!name) name = "N/A";

  const email = analysis.candidate_email || analysis.email || "";
  const jd_title = analysis.job_title || analysis.jd || raw_json.job_title || globalContext.target_role || "N/A";
  const date = analysis.created_at ? new Date(analysis.created_at).toLocaleDateString() : (analysis.date || "-");

  // Parse salary range strings/objects robustly
  let minSalary = 0;
  let maxSalary = 0;
  const rangeStr = negotiationObj.expected_salary_range || snapshotObj.expected_salary || "";
  if (typeof rangeStr === "string" && rangeStr !== "N/A" && rangeStr !== "") {
    const matches = rangeStr.match(/\d+/g);
    if (matches && matches.length >= 2) {
      minSalary = Number(matches[0]);
      maxSalary = Number(matches[1]);
      if (minSalary < 100) minSalary *= 100000;
      if (maxSalary < 100) maxSalary *= 100000;
    } else if (matches && matches.length === 1) {
      minSalary = Number(matches[0]);
      if (minSalary < 100) minSalary *= 100000;
      maxSalary = minSalary;
    }
  } else if (typeof negotiationObj.expected_range === "object") {
    minSalary = negotiationObj.expected_range?.min || 0;
    maxSalary = negotiationObj.expected_range?.max || 0;
  }

  const evaluatedSkillsList = skillsObj.dynamic_jd_competencies || skillsObj.evaluated_skills || [];

  const candidate = {
    id: String(analysis.id || analysis.analysis_id || ""),
    candidate: name,
    email: email,
    jd: jd_title,
    date: date,
    overallScore: analysis.score ?? overviewObj.engine_scores?.skill_score ?? 90,
    overallConfidence: globalContext.overall_confidence_score ?? 85,

    skillIntelligence: {
      score: overviewObj.engine_scores?.skill_score ?? skillsObj.required_skills_match ?? 90,
      confidence: skillsObj.confidence_score ?? 85,
      verdict: skillsObj.summary_text ?? snapshotObj.resume_summary ?? "",
      skills: evaluatedSkillsList.map((s: any) => ({
        name: s.skill_name || s.name || "",
        level: s.proficiency || s.proficiency_label || (s.score >= 85 ? "Expert" : s.score >= 70 ? "Advanced" : s.score >= 50 ? "Intermediate" : "Basic"),
        depth: s.score ?? s.proficiency_score ?? undefined,
        evidence: s.evidence || s.inference_chain || (typeof skillsObj.resume_evidence === 'object' ? skillsObj.resume_evidence[s.skill_name || s.name] : "") || "",
      })),
      hiddenStrengths: skillsObj.hidden_strengths || skillsObj.insights?.hidden_strengths || snapshotObj.top_strengths || [],
      missingCritical: (skillsObj.missing_skills || skillsObj.missing_critical_skills || skillsObj.insights?.missing_critical_skills || [])
        .filter((s: any) => typeof s === 'string' && s.trim() && !s.toLowerCase().includes("no critical")),
      certifications: skillsObj.certifications || [],
      projectMapping: skillsObj.project_mapping || [],
    },

    career: {
      totalYears: careerObj.total_experience_years || analysis.total_experience_years,
      relevantYears: careerObj.relevant_experience_years,
      historySummary: careerObj.employment_history_summary || snapshotObj.experience || "",
      timeline: careerObj.career_timeline || [],
      stability: careerObj.career_stability || {},
      progression: careerObj.career_progression || {},
      majorAchievements: careerObj.major_achievements || [],
      industryExperience: careerObj.industry_experience || [],
      domainExposure: careerObj.domain_exposure || skillsObj.domain_expertise || [],
    },

    authenticity: {
      score: overviewObj.engine_scores?.authenticity_score ?? authObj.truthfulness_score ?? 76,
      confidence: authObj.confidence_score ?? 70,
      verdict: authObj.summary_text ?? "",
      truthfulness: authObj.truthfulness_score ?? 76,
      details: authObj.pattern_analysis || authObj.truthfulness_bullets || [],
      patterns: authObj.pattern_analysis || [],
      suspiciousFlags: (authObj.suspicious_flags && authObj.suspicious_flags.length > 0)
        ? authObj.suspicious_flags.map((f: any) => typeof f === 'string' ? { severity: "High", section: "Timeline / Resume Flag", issue: f } : f)
        : (authObj.pattern_analysis || []).map((p: string) => ({ severity: "Medium", section: "Behavioral Pattern", issue: p })),
    },

    riskPrediction: {
      score: overviewObj.engine_scores?.stability_score ?? riskObj.confidence_score ?? 50,
      confidence: riskObj.confidence_score ?? 90,
      verdict: riskObj.summary_text ?? "",
      joiningRisk: riskObj.joining_score ?? riskObj.metrics?.joining?.score ?? undefined,
      earlyAttrition: riskObj.attrition_score ?? riskObj.metrics?.attrition?.score ?? undefined,
      offerDrop: riskObj.offer_drop_score ?? riskObj.metrics?.instability?.score ?? riskObj.metrics?.joining?.score ?? undefined,
      careerInstability: riskObj.career_instability_score ?? riskObj.metrics?.instability?.score ?? undefined,
      culturalMismatch: riskObj.cultural_score ?? riskObj.metrics?.cultural?.score ?? undefined,
      signals: riskObj.risk_signals || riskObj.signals || analysis.risks || [],
    },

    negotiation: {
      score: negotiationObj.score ?? negotiationObj.acceptance_probability ?? (optData.negotiation_intelligence ? 75 : undefined),
      confidence: negotiationObj.confidence_score ?? 80,
      verdict: negotiationObj.summary_text ?? "",
      acceptanceProbability: negotiationObj.acceptance_probability ?? 80,
      counterOfferChance: negotiationObj.counter_offer_chance ?? 30,
      expectedRange: {
        min: minSalary || undefined,
        max: maxSalary || undefined,
        currency: negotiationObj.expected_range?.currency || "INR",
      },
      compensationAlignment: negotiationObj.salary_alignment_label || negotiationObj.compensation_alignment || undefined,
      insights: negotiationObj.insights || [],
    },

    market: {
      score: marketObj.score ?? marketObj.scarcity_score ?? marketObj.talent_scarcity ?? overviewObj.engine_scores?.market_score ?? undefined,
      confidence: marketObj.confidence_score ?? 85,
      verdict: marketObj.summary_text ?? "",
      talentScarcity: marketObj.talent_scarcity ?? marketObj.scarcity_score ?? undefined,
      replacementDifficulty: marketObj.replacement_difficulty_score ?? undefined,
      hiringCompetition: marketObj.competition_score ?? undefined,
      demandTrend: marketObj.demand_trend_label || undefined,
      insights: marketObj.market_insights || [],
    },

    roleCompatibility: {
      score: overviewObj.engine_scores?.role_fit_score ?? roleObj.confidence_score ?? 90,
      confidence: roleObj.confidence_score ?? 90,
      verdict: roleObj.summary_text ?? roleObj.role_compatibility_summary ?? "",
      profileType: roleObj.archetype_label ?? roleObj.archetype ?? undefined,
      builderVsMaintainer: roleObj.behavioral_sliders?.maintainer_vs_builder ?? roleObj.maintainer_vs_builder ?? undefined,
      executionVsArchitect: roleObj.behavioral_sliders?.execution_vs_architect ?? roleObj.execution_vs_architect ?? undefined,
      startupVsCorporate: roleObj.behavioral_sliders?.corporate_vs_startup ?? roleObj.corporate_vs_startup ?? undefined,
      icVsManager: roleObj.behavioral_sliders?.manager_vs_ic ?? roleObj.manager_vs_ic ?? undefined,
      ownershipCapacity: roleObj.behavioral_scores?.ownership ?? roleObj.ownership_score ?? undefined,
      learningAgility: roleObj.behavioral_scores?.learning ?? roleObj.learning_score ?? undefined,
      transitionSuccess: roleObj.behavioral_scores?.transition ?? roleObj.transition_score ?? undefined,
    },

    hiringDecision: {
      classification: globalContext.overall_recommendation_label ?? snapshotObj.hiring_recommendation ?? analysis.hiring_recommendation ?? "Hire",
      narrative: globalContext.executive_summary ?? snapshotObj.resume_summary ?? recruiterObj.executive_summary ?? "",
      successProbability: overviewObj.predictive_metrics?.success_probability ?? roleObj.success_probability ?? 88,
      performanceBand: overviewObj.predictive_metrics?.performance_band 
        ?? (overviewObj.performance_percentile !== undefined && overviewObj.performance_percentile !== null 
            ? `${overviewObj.performance_percentile}%` 
            : undefined),
      rampUp: (overviewObj.predictive_metrics?.ramp_up_time !== undefined && overviewObj.predictive_metrics?.ramp_up_time !== null)
        ? (typeof overviewObj.predictive_metrics.ramp_up_time === "number" || /^\d+$/.test(String(overviewObj.predictive_metrics.ramp_up_time).trim())
            ? `${overviewObj.predictive_metrics.ramp_up_time}w`
            : String(overviewObj.predictive_metrics.ramp_up_time))
        : skillsObj.learning_curve || undefined,
      retentionProbability: overviewObj.predictive_metrics?.retention_probability ?? undefined,
      keyReasons: overviewObj.decision_factors || recruiterObj.bet_on || [],
    },

    recruiterInsights: {
      probeInInterview: recruiterObj.probe_in_interview || [],
      hiddenRedFlags: recruiterObj.red_flags || [],
      strengthsToBetOn: recruiterObj.bet_on || [],
      hiringStrategy: recruiterObj.hiring_strategy_text || recruiterObj.executive_summary || "",
      interviewQuestions: (recruiterObj.interview_questions || []).map((q: any) => ({
        question: q.question_text || q.question || "",
        why: q.why_rationale || q.why || "",
        probes: q.probe_instructions || q.probes || "",
      })),
    },
  };

  const engineGauges = [
    { label: "Skill", value: overviewObj.engine_scores?.skill_score ?? candidate.skillIntelligence.score },
    { label: "Role Fit", value: overviewObj.engine_scores?.role_fit_score ?? candidate.roleCompatibility.score },
    { label: "Level Fit", value: overviewObj.engine_scores?.level_fit_score },
    { label: "Must-Have", value: overviewObj.engine_scores?.must_have_score },
    { label: "Stability", value: overviewObj.engine_scores?.stability_score ?? candidate.riskPrediction.score },
    { label: "Additional", value: overviewObj.engine_scores?.additional_score ?? candidate.negotiation.score },
    { label: "Authenticity", value: overviewObj.engine_scores?.authenticity_score ?? candidate.authenticity.score },
  ].filter(g => g.value !== undefined && g.value !== null);

  const radarData = engineGauges.map(g => ({
    subject: g.label,
    score: g.value ?? 0
  }));

  const d = candidate.hiringDecision;
  const rc = candidate.roleCompatibility;

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      {/* Compact Header */}
      <div className="flex items-center gap-3 mb-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-semibold text-foreground">{candidate.candidate}</h1>
            <HiringClassificationBadge classification={d.classification} />
            <ConfidenceBadge confidence={candidate.overallConfidence} />
          </div>
          <p className="text-xs text-muted-foreground">{candidate.jd} · {candidate.date}</p>
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <Download className="h-3.5 w-3.5" /> Export
        </Button>
      </div>

      {/* Decision Banner - Compact */}
      <Card className={`mb-4 ${
        d.classification === "Strong Hire" ? "border-success/30" :
        d.classification === "Hire" ? "border-primary/30" :
        d.classification === "Risky Hire" ? "border-warning/30" :
        d.classification === "Reject" ? "border-destructive/30" :
        "border-border"
      }`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex flex-col items-center gap-1.5 shrink-0">
              <HiringClassificationBadge classification={d.classification} size="lg" />
              {d.successProbability !== undefined && (
                <p className="text-sm font-medium text-muted-foreground mt-1">
                  Success Probability — <span className="font-bold text-foreground font-mono text-base">{d.successProbability}%</span>
                </p>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-muted-foreground leading-relaxed">{d.narrative}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Engine Navigation - Horizontal scroll pills */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1 scrollbar-none">
        {ENGINES.map(eng => {
          const Icon = eng.icon;
          const isActive = activeTab === eng.id;
          return (
            <button
              key={eng.id}
              onClick={() => setActiveTab(eng.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-3 w-3" />
              {eng.label}
            </button>
          );
        })}
      </div>

      {/* Content Panels */}
      <div className="space-y-4">
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
              <Card className="lg:col-span-2">
                <CardHeader className="pb-2 p-4">
                  <CardTitle className="text-sm flex items-center gap-2"><Brain className="h-3.5 w-3.5 text-primary" /> Intelligence Radar</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <RadarChart data={radarData} series={[{ dataKey: "score", name: candidate.candidate, color: "hsl(222 47% 11%)" }]} height={240} />
                </CardContent>
              </Card>
              <Card className="lg:col-span-3">
                <CardHeader className="pb-2 p-4">
                  <CardTitle className="text-sm flex items-center gap-2"><Target className="h-3.5 w-3.5 text-primary" /> Engine Scores</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {engineGauges.map(g => (
                      <GaugeChart key={g.label} value={g.value} label={g.label} size={85} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-2 p-4">
                <CardTitle className="text-sm flex items-center gap-2"><Lightbulb className="h-3.5 w-3.5 text-primary" /> Key Decision Factors</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {d.keyReasons.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No decision factors available.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {d.keyReasons.map((r, i) => (
                      <div key={i} className="flex items-start gap-2 p-2.5 rounded-md bg-secondary text-sm">
                        <span className="text-primary font-semibold text-xs mt-0.5">{i + 1}.</span>
                        <span className="text-foreground text-xs">{r}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === "skills" && (
          <>
            <Card>
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Brain className="h-3.5 w-3.5 text-primary" /> Skill Intelligence</CardTitle>
                  <ConfidenceBadge confidence={candidate.skillIntelligence.confidence} />
                </div>
                <p className="text-xs text-muted-foreground italic mt-1">"{candidate.skillIntelligence.verdict}"</p>
              </CardHeader>
              <CardContent className="p-4 pt-2 space-y-2">
                {candidate.skillIntelligence.skills.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No skills evaluated.</p>
                ) : (
                  candidate.skillIntelligence.skills.map((s) => (
                    <DepthBar key={s.name} label={s.name} value={s.depth} level={s.level} />
                  ))
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" /> Hidden Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  {candidate.skillIntelligence.hiddenStrengths.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No hidden strengths found.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.skillIntelligence.hiddenStrengths.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <ChevronRight className="h-3 w-3 text-success mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> Missing Critical
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  {candidate.skillIntelligence.missingCritical.length === 0 ? (
                    <p className="text-xs text-success">No critical gaps ✓</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.skillIntelligence.missingCritical.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <AlertTriangle className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Eye className="h-3.5 w-3.5 text-primary" /> Evidence</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                {candidate.skillIntelligence.skills.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No evidence available.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {candidate.skillIntelligence.skills.map((s) => (
                      <div key={s.name} className="p-2.5 rounded-md bg-secondary">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-medium text-foreground">{s.name}</span>
                          <Badge variant={s.level === "Expert" ? "default" : "secondary"} className="text-[10px] h-4">
                            {s.level}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground">{s.evidence}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {candidate.skillIntelligence.certifications.length > 0 && (
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><Award className="h-3.5 w-3.5 text-warning" /> Certifications</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  <div className="flex flex-wrap gap-2">
                    {candidate.skillIntelligence.certifications.map((c: string, idx: number) => (
                      <Badge key={idx} variant="outline" className="text-xs bg-card py-1 px-2.5">{c}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {candidate.skillIntelligence.projectMapping.length > 0 && (
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><FolderGit2 className="h-3.5 w-3.5 text-primary" /> Project Competency Mapping</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2">
                  {candidate.skillIntelligence.projectMapping.map((pm: any, idx: number) => (
                    <div key={idx} className="p-3 rounded-lg bg-secondary/30 border border-border/50 space-y-1.5">
                      <p className="text-xs font-semibold text-foreground">{pm.project_name}</p>
                      <div className="flex flex-wrap gap-1">
                        {(pm.skills_used || []).map((sk: string, sIdx: number) => (
                          <Badge key={sIdx} variant="secondary" className="text-[10px] px-1.5 py-0">{sk}</Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </>
        )}

        {activeTab === "career" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 text-primary" /> Employment History & Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1 space-y-3">
                {candidate.career.historySummary && (
                  <p className="text-xs text-foreground bg-secondary/40 p-3 rounded-lg leading-relaxed">
                    {candidate.career.historySummary}
                  </p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 text-center">
                    <p className="text-lg font-bold text-foreground">{candidate.career.totalYears || "N/A"} yrs</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Experience</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 text-center">
                    <p className="text-lg font-bold text-foreground">{candidate.career.relevantYears || "N/A"} yrs</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Relevant Experience</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 text-center">
                    <p className={`text-lg font-bold ${
                      candidate.career.stability?.label === "Volatile" ? "text-destructive" :
                      candidate.career.stability?.label === "Stable" ? "text-success" : "text-warning"
                    }`}>{candidate.career.stability?.label || "N/A"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Career Stability</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary/30 border border-border/50 text-center">
                    <p className="text-lg font-bold text-success">{candidate.career.progression?.label || "N/A"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Career Trajectory</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Career Timeline */}
            {candidate.career.timeline.length > 0 && (
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <History className="h-3.5 w-3.5 text-primary" /> Career Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  <div className="space-y-3">
                    {candidate.career.timeline.map((item: any, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-card border border-border shadow-sm flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-foreground">{item.title}</h4>
                            <p className="text-xs text-muted-foreground">{item.company}</p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <Badge variant="outline" className="text-[10px] mb-0.5">
                            {item.start_year || ""} – {item.end_year === 0 ? "Present" : item.end_year || ""}
                          </Badge>
                          <p className="text-[11px] text-muted-foreground">{item.duration_months ? `${item.duration_months} mos` : ""} {item.role_level ? `(${item.role_level})` : ""}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Major Achievements & Industry Exposure */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidate.career.majorAchievements.length > 0 && (
                <Card>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Award className="h-3.5 w-3.5 text-warning" /> Major Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-1 space-y-2">
                    {candidate.career.majorAchievements.map((ach: any, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-secondary/40 space-y-1">
                        <p className="text-xs font-semibold text-foreground">{ach.achievement}</p>
                        <p className="text-[11px] text-muted-foreground">{ach.evidence || ach.impact}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {candidate.career.domainExposure.length > 0 && (
                <Card>
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-info" /> Domain & Industry Exposure
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-1 space-y-3">
                    <div>
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase mb-1.5">Domains</p>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.career.domainExposure.map((domain: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">{domain}</Badge>
                        ))}
                      </div>
                    </div>
                    {candidate.career.industryExperience.length > 0 && (
                      <div>
                        <p className="text-[11px] font-semibold text-muted-foreground uppercase mb-1.5">Industry Tenures</p>
                        <div className="space-y-1">
                          {candidate.career.industryExperience.map((ind: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center text-xs p-1.5 bg-secondary/30 rounded">
                              <span className="text-foreground">{ind.industry}</span>
                              <span className="text-muted-foreground font-medium">{ind.years} yrs</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {activeTab === "authenticity" && (
          <>
            <Card>
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><Shield className="h-3.5 w-3.5 text-primary" /> Authenticity Engine</CardTitle>
                  <ConfidenceBadge confidence={candidate.authenticity.confidence} />
                </div>
                <p className="text-xs text-muted-foreground italic mt-1">"{candidate.authenticity.verdict}"</p>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <div className="shrink-0 flex justify-center w-full md:w-auto">
                    <GaugeChart value={candidate.authenticity.truthfulness} label="Truthfulness" size={120} />
                  </div>
                  <div className="flex-1 w-full space-y-2">
                    <h4 className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      Pattern Analysis
                    </h4>
                    <div className="space-y-2 bg-secondary/30 p-3 rounded-lg border border-border/50">
                      {candidate.authenticity.details.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No pattern analysis detail available.</p>
                      ) : (
                        candidate.authenticity.details.map((d, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <ChevronRight className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                            <p className="text-xs text-foreground leading-relaxed">{d}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {candidate.authenticity.suspiciousFlags.length > 0 && (
              <Card className="border-destructive/20">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Suspicious Flags</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1 space-y-2">
                  {candidate.authenticity.suspiciousFlags.map((f, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-md bg-secondary">
                      <Badge variant={f.severity === "High" ? "destructive" : "secondary"} className="text-[10px] h-4 shrink-0">
                        {f.severity}
                      </Badge>
                      <div>
                        <p className="text-xs font-medium text-foreground">{f.section}</p>
                        <p className="text-[11px] text-muted-foreground">{f.issue}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

          </>
        )}

        {activeTab === "risk" && (
          <>
            <Card>
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5 text-primary" /> Risk Prediction</CardTitle>
                  <ConfidenceBadge confidence={candidate.riskPrediction.confidence} />
                </div>
                <p className="text-xs text-muted-foreground italic mt-1">"{candidate.riskPrediction.verdict}"</p>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <RiskMeter label="Joining" value={candidate.riskPrediction.joiningRisk} />
                  <RiskMeter label="Attrition" value={candidate.riskPrediction.earlyAttrition} />
                  <RiskMeter label="Offer Drop" value={candidate.riskPrediction.offerDrop} />
                  <RiskMeter label="Instability" value={candidate.riskPrediction.careerInstability} />
                  <RiskMeter label="Cultural" value={candidate.riskPrediction.culturalMismatch} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm">Risk Signals</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                {candidate.riskPrediction.signals.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No risk signals detected.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {candidate.riskPrediction.signals.map((s, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-1.5 p-2 rounded-md bg-secondary">
                        <AlertTriangle className="h-3 w-3 text-warning mt-0.5 shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === "negotiation" && (
          <>
            <Card>
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2"><DollarSign className="h-3.5 w-3.5 text-primary" /> Negotiation Intelligence</CardTitle>
                  <ConfidenceBadge confidence={candidate.negotiation.confidence} />
                </div>
                <p className="text-xs text-muted-foreground italic mt-1">"{candidate.negotiation.verdict}"</p>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <GaugeChart value={candidate.negotiation.acceptanceProbability} label="Acceptance" size={100} />
                  <GaugeChart value={candidate.negotiation.counterOfferChance} label="Counter-Offer" size={100} />
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-secondary">
                    <p className="text-sm font-bold text-foreground">
                      {candidate.negotiation.expectedRange.min && candidate.negotiation.expectedRange.min > 0
                        ? `₹${(candidate.negotiation.expectedRange.min / 100000).toFixed(0)}L - ₹${(candidate.negotiation.expectedRange.max / 100000).toFixed(0)}L`
                        : "N/A"
                      }
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">Expected Range</p>
                  </div>
                  <div className="flex flex-col items-center justify-center p-3 rounded-lg bg-secondary">
                    <p className={`text-sm font-bold ${
                      candidate.negotiation.compensationAlignment === "Underpaid" ? "text-success" :
                      candidate.negotiation.compensationAlignment === "Market-Aligned" ? "text-foreground" :
                      candidate.negotiation.compensationAlignment ? "text-destructive" : "text-muted-foreground"
                    }`}>{candidate.negotiation.compensationAlignment || "N/A"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Alignment</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm">Insights</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                {candidate.negotiation.insights.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No negotiation insights available.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {candidate.negotiation.insights.map((s, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                        <Lightbulb className="h-3 w-3 text-warning mt-0.5 shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}



        {activeTab === "role" && (
          <Card>
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm flex items-center gap-2"><Users className="h-3.5 w-3.5 text-primary" /> Role Compatibility</CardTitle>
                <ConfidenceBadge confidence={rc.confidence} />
              </div>
              <p className="text-xs text-muted-foreground italic mt-1">"{rc.verdict}"</p>
              {rc.profileType && <Badge variant="outline" className="mt-2 text-xs">{rc.profileType}</Badge>}
            </CardHeader>
            <CardContent className="p-4 pt-2 space-y-4">
              <div className="space-y-5">
                {[
                  { label: "Builder vs Maintainer", value: rc.builderVsMaintainer, left: "Maintainer", right: "Builder" },
                  { label: "Execution vs Architect", value: rc.executionVsArchitect, left: "Execution", right: "Architect" },
                  { label: "Startup vs Corporate", value: rc.startupVsCorporate, left: "Corporate", right: "Startup" },
                  { label: "IC vs Manager", value: rc.icVsManager, left: "Manager", right: "IC" },
                ].map((item) => {
                  const val = item.value;
                  const isValAvailable = val !== undefined && val !== null;
                  
                  let biasLabel = "Not Evaluated";
                  if (isValAvailable) {
                    if (val >= 45 && val <= 55) {
                      biasLabel = "Balanced";
                    } else if (val > 55 && val <= 75) {
                      biasLabel = `Moderate ${item.right}`;
                    } else if (val > 75) {
                      biasLabel = `Strong ${item.right}`;
                    } else if (val < 45 && val >= 25) {
                      biasLabel = `Moderate ${item.left}`;
                    } else if (val < 25) {
                      biasLabel = `Strong ${item.left}`;
                    }
                  }

                  return (
                    <div key={item.label} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className={`transition-all duration-300 ${isValAvailable && val < 50 ? "font-semibold text-foreground" : "text-muted-foreground text-[11px]"}`}>
                          {item.left} {isValAvailable && `(${100 - val}%)`}
                        </span>
                        <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${
                          !isValAvailable 
                            ? "text-muted-foreground bg-secondary" 
                            : val >= 45 && val <= 55
                              ? "text-muted-foreground bg-secondary"
                              : "text-primary bg-primary/10"
                        }`}>
                          {biasLabel}
                        </span>
                        <span className={`transition-all duration-300 ${isValAvailable && val > 50 ? "font-semibold text-foreground" : "text-muted-foreground text-[11px]"}`}>
                          {isValAvailable && `(${val}%)`} {item.right}
                        </span>
                      </div>
                      
                      <div className="h-2 rounded-full bg-secondary relative">
                        {/* Center marker line */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2" />
                        
                        {/* Highlighted range track */}
                        {isValAvailable && (
                          <div
                            className="absolute top-0 bottom-0 bg-primary/30 rounded-full"
                            style={{
                              left: val > 50 ? "50%" : `${val}%`,
                              right: val > 50 ? `${100 - val}%` : "50%",
                            }}
                          />
                        )}
                        
                        {/* Interactive-looking thumb handle */}
                        {isValAvailable && (
                          <div
                            className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-primary border-2 border-background shadow-md transition-all duration-700"
                            style={{ left: `calc(${val}% - 7px)` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <Separator />
              <div className="grid grid-cols-3 gap-3">
                <GaugeChart value={rc.ownershipCapacity} label="Ownership" size={90} />
                <GaugeChart value={rc.learningAgility} label="Learning" size={90} />
                <GaugeChart value={rc.transitionSuccess} label="Transition" size={90} />
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "recruiter" && (
          <>
            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><MessageSquare className="h-3.5 w-3.5 text-primary" /> Hiring Strategy</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1">
                {candidate.recruiterInsights.hiringStrategy ? (
                  <p className="text-xs text-foreground bg-secondary rounded-lg p-3 leading-relaxed">{candidate.recruiterInsights.hiringStrategy}</p>
                ) : (
                  <p className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3 italic">No hiring strategy provided.</p>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><Target className="h-3.5 w-3.5 text-info" /> Probe in Interview</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  {candidate.recruiterInsights.probeInInterview.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No probe areas identified.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.recruiterInsights.probeInInterview.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <ChevronRight className="h-3 w-3 text-info mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card className="border-destructive/20">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Red Flags</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  {candidate.recruiterInsights.hiddenRedFlags.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No red flags identified.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.recruiterInsights.hiddenRedFlags.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <AlertTriangle className="h-3 w-3 text-destructive mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
              <Card className="border-success/20">
                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><Lightbulb className="h-3.5 w-3.5 text-success" /> Bet On</CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-1">
                  {candidate.recruiterInsights.strengthsToBetOn.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No special areas highlighted to bet on.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.recruiterInsights.strengthsToBetOn.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <ChevronRight className="h-3 w-3 text-success mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><FileText className="h-3.5 w-3.5 text-primary" /> Interview Questions</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1 space-y-4">
                {candidate.recruiterInsights.interviewQuestions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No interview questions generated.</p>
                ) : (
                  <Accordion type="single" collapsible className="w-full space-y-3">
                    {candidate.recruiterInsights.interviewQuestions.map((q, i) => (
                      <AccordionItem value={`item-${i}`} key={i} className="border border-border/60 bg-card rounded-xl shadow-sm overflow-hidden group">
                        <AccordionTrigger className="hover:no-underline hover:bg-secondary/40 px-5 py-4 transition-colors">
                          <div className="flex items-start gap-3 w-full pr-4 text-left">
                            <span className="text-primary font-bold whitespace-nowrap mt-0.5">Q{i + 1}</span>
                            <span className="text-sm font-semibold leading-relaxed text-foreground group-data-[state=open]:text-primary transition-colors">{q.question}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-5 pb-5 pt-1">
                          <div className="ml-7 border-l-2 border-border/80 pl-4 py-1 space-y-5">
                            <div>
                              <h5 className="text-xs font-bold text-foreground mb-1.5 flex items-center gap-1.5">
                                <Target className="h-3.5 w-3.5 text-muted-foreground" />
                                Why ask this?
                              </h5>
                              <p className="text-xs text-muted-foreground leading-relaxed">{q.why}</p>
                            </div>
                            
                            <div>
                              <h5 className="text-xs font-bold text-foreground mb-2 flex items-center gap-1.5">
                                <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                                What to look for:
                              </h5>
                              <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                                {q.probes.split(/(?=GOOD answer:|RED FLAG answer:)/i).map((part: string, pIdx: number) => {
                                  if (part.toLowerCase().startsWith("good answer:")) {
                                    return (
                                      <div key={pIdx} className="flex gap-2 items-start bg-success/10 p-3 rounded-md border border-success/20">
                                        <span className="text-success font-bold shrink-0">Good:</span>
                                        <span className="text-foreground">{part.replace(/good answer:/i, "").trim()}</span>
                                      </div>
                                    );
                                  }
                                  if (part.toLowerCase().startsWith("red flag answer:")) {
                                    return (
                                      <div key={pIdx} className="flex gap-2 items-start bg-destructive/10 p-3 rounded-md border border-destructive/20">
                                        <span className="text-destructive font-bold shrink-0">Red Flag:</span>
                                        <span className="text-foreground">{part.replace(/red flag answer:/i, "").trim()}</span>
                                      </div>
                                    );
                                  }
                                  return part.trim() ? <div key={pIdx} className="px-1">{part.replace(/^Probe:\s*/i, "").trim()}</div> : null;
                                })}
                              </div>
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
