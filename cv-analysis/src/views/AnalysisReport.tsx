import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@pie/auth";
import {
  Brain, Download, FileText, Shield, Target, AlertTriangle, DollarSign, Globe, Users, MessageSquare, Lightbulb,
  ChevronRight, Briefcase, History, Award, FolderGit2, CheckCircle2, AlertCircle, HelpCircle,
} from "lucide-react";
import RadarChart from "@pie/ui/charts/RadarChart";
import GaugeChart from "@/components/GaugeChart";
import RiskMeter from "@/components/RiskMeter";
import ConfidenceBadge from "@pie/ui/charts/ConfidenceBadge";
import HiringClassificationBadge from "@pie/ui/charts/HiringClassificationBadge";
import { BlockSkeleton, Button, cn, ErrorState, InkPanel, MetricGrid, Page, PageHeader, SEGMENT_LIST, segmentClass, type Metric } from "@pie/ui";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@pie/ui";
import { Separator } from "@pie/ui";
import { Badge } from "@pie/ui";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@pie/ui";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import type { LooseJson } from "@pie/api-client";

// Reordered tabs as specified: Overview, Skills, Recruiter, Career & Timeline, Authenticity, Risk, Negotiation, Role Fit
const ENGINES = [
  { id: "overview", label: "Overview", icon: Brain },
  { id: "skills", label: "Skills", icon: Target },
  { id: "recruiter", label: "Recruiter", icon: MessageSquare },
  { id: "career", label: "Career & Timeline", icon: Briefcase },
  { id: "authenticity", label: "Authenticity", icon: Shield },
  { id: "risk", label: "Risk", icon: AlertTriangle },
  { id: "negotiation", label: "Negotiation", icon: DollarSign },
  { id: "role", label: "Role Fit", icon: Users },
] as const;

// Helper component to display text directly without truncation or expand buttons
function ExpandableText({ text }: { text?: string; maxChars?: number; label?: string }) {
  if (!text || !text.trim()) return null;
  return <p className="text-xs text-muted-foreground leading-relaxed mt-1">{text}</p>;
}

// Helper to extract sections from probe instructions
function extractAnswerSection(text: string, prefix: string): string {
  if (!text) return "";
  const idx = text.toLowerCase().indexOf(prefix.toLowerCase());
  if (idx === -1) return "";
  const sub = text.slice(idx + prefix.length);
  const nextIdx = sub.search(/GOOD answer:|RED FLAG answer:|Probe:/i);
  if (nextIdx !== -1) {
    return sub.slice(0, nextIdx).trim();
  }
  return sub.trim();
}

function groupProjectsByCompany(projectMapping: LooseJson[]) {
  if (!Array.isArray(projectMapping) || projectMapping.length === 0) return [];

  const map = new Map<string, { company: string; projects: string[]; skills: Set<string> }>();

  projectMapping.forEach((pm) => {
    const fullTitle = pm.project_name || pm.title || pm.company_name || pm.name || "Project";
    const match = fullTitle.match(/^(.*?)\s*\(([^)]+)\)$/);
    let companyName = pm.company || pm.organization || pm.company_name || "";
    let projectName = fullTitle;

    if (match) {
      projectName = match[1].trim();
      companyName = match[2].trim();
    } else if (!companyName) {
      companyName = fullTitle;
      projectName = "";
    }

    const key = companyName.trim().toUpperCase();
    if (!map.has(key)) {
      map.set(key, { company: companyName.trim(), projects: [], skills: new Set<string>() });
    }

    const entry = map.get(key)!;
    if (projectName && projectName !== companyName && !entry.projects.includes(projectName)) {
      entry.projects.push(projectName);
    }

    const rawSkills = pm.skills_used || pm.skills || pm.competencies || [];
    const skillsList = Array.isArray(rawSkills) ? rawSkills : typeof rawSkills === "string" ? rawSkills.split(",") : [];
    skillsList.forEach((sk: string) => {
      if (sk && sk.trim()) entry.skills.add(sk.trim());
    });
  });

  return Array.from(map.values()).map(g => ({
    company: g.company,
    projects: g.projects,
    skills: Array.from(g.skills)
  }));
}

export default function AnalysisReportPage() {
  const { id, jdId: pathJdId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const jdId = pathJdId || searchParams.get("jd");
  const [activeTab, setActiveTab] = useState("overview");
  const { user } = useAuth();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["report-comparison", id, jdId],
    queryFn: async () => {
      const activeJdId = Number(jdId);
      if (!activeJdId || user?.role === "super_admin") {
        const companyId = searchParams.get("company_id");
        const extraParams = user?.role === "super_admin" ? {
           analysis_id: Number(id),
           job_description_id: activeJdId || undefined,
           company_id: companyId ? Number(companyId) : undefined
        } : undefined;
        
        const res = await adminApi.getAnalyses(1, 100, undefined, extraParams);
        const list = res?.data?.items || res?.data?.results || [];
        const found = list.find((item: LooseJson) => Number(item.id) === Number(id));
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
      <Page>
        <PageHeader title="Analysis report" back={{ label: "Back", onClick: () => navigate(-1) }} />
        <BlockSkeleton count={1} className="sm:grid-cols-1 lg:grid-cols-1 [&>*]:h-24" />
        <BlockSkeleton count={3} className="lg:grid-cols-3 [&>*]:h-56" />
      </Page>
    );
  }

  const compData = data?.data || data || {};
  const analyses = compData.candidates || compData.analyses || compData.items || (Array.isArray(compData) ? compData : []);
  const analysis = analyses[0];

  if (isError || !analysis) {
    return (
      <Page>
        <PageHeader title="Analysis report" back={{ label: "Back", onClick: () => navigate(-1) }} />
        <Card>
          <ErrorState
            title={isError ? "Couldn't load this report" : "Report not found"}
            error={isError ? error : "The link may be out of date, or the analysis may still be running."}
            onRetry={() => refetch()}
          />
        </Card>
      </Page>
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

  const hiringStrategyDimension = raw_json.hiring_strategy_dimension || optData.hiring_strategy_dimension || recruiterObj.hiring_strategy_dimension || null;
  const offerBlueprintObj = raw_json.offer_blueprint || recruiterObj.offer_blueprint || hiringStrategyDimension?.offer_blueprint || null;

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

  // Normalize evaluated skills (supports display-friendly fields: Headline, Evidence, Verdict, Reasoning)
  const rawSkillsList = skillsObj.dynamic_jd_competencies || skillsObj.evaluated_skills || skillsObj.skills || [];
  const normalizedSkills = Array.isArray(rawSkillsList) ? rawSkillsList.map((s: LooseJson) => {
    if (typeof s === "string") {
      return {
        name: s,
        headline: s,
        level: "Advanced",
        depth: 80,
        verdict: "demonstrated",
        evidence: typeof skillsObj.resume_evidence === 'object' ? (skillsObj.resume_evidence[s] || "") : "",
        reasoning: "",
      };
    }
    const skillName = s.skill_name || s.name || s.headline || "";
    return {
      name: skillName,
      headline: s.headline || skillName,
      level: s.proficiency || s.proficiency_label || s.level || (s.score >= 85 ? "Expert" : s.score >= 70 ? "Advanced" : s.score >= 50 ? "Intermediate" : "Basic"),
      depth: s.score ?? s.proficiency_score ?? s.depth ?? undefined,
      verdict: s.status || s.verdict || (s.score >= 70 ? "demonstrated" : "inferred_present"),
      evidence: s.evidence || s.inference_chain || (typeof skillsObj.resume_evidence === 'object' ? skillsObj.resume_evidence[skillName] : "") || "",
      reasoning: s.reasoning || s.full_reasoning || s.details || s.inference_chain || "",
    };
  }) : [];

  // Authenticity separated sections (Point 4)
  const patternAnalysis: string[] = authObj.pattern_analysis || authObj.patterns || authObj.details || [];
  const verificationRequired: string[] = authObj.verification_required || authObj.verification_bullets || authObj.verifications || [];
  const rawCriticalFlags = authObj.critical_flags || authObj.suspicious_flags || authObj.flags || [];
  const criticalFlags = rawCriticalFlags.map((f: LooseJson) => {
    if (typeof f === "string") {
      return { severity: "High", section: "Authenticity Flag", issue: f };
    }
    return {
      severity: f.severity || "High",
      section: f.section || f.title || "Authenticity Flag",
      issue: f.issue || f.description || f.detail || "",
      reasoning: f.reasoning || f.mitigation_advice || "",
    };
  });

  // Probe Areas (Point 8)
  const rawProbes = recruiterObj.probe_areas || recruiterObj.probe_in_interview || [];
  const normalizedProbes = rawProbes.map((item: LooseJson) => {
    if (typeof item === "string") {
      const parts = item.split(":");
      if (parts.length > 1) {
        return {
          title: parts[0].trim(),
          importance: "Medium",
          goal: parts.slice(1).join(":").trim(),
          reasoning: item,
        };
      }
      return {
        title: item,
        importance: "Medium",
        goal: "Probe depth of experience during interview",
        reasoning: item,
      };
    }
    return {
      title: item.title || item.probe_text || item.topic || "",
      importance: item.importance || item.severity || item.priority || "Medium",
      goal: item.goal || item.objective || item.why || "",
      reasoning: item.reasoning || item.full_reasoning || item.details || "",
    };
  });

  // Candidate Concerns (Point 9)
  const rawConcerns = recruiterObj.candidate_concerns || recruiterObj.red_flags || recruiterObj.hidden_red_flags || [];
  const normalizedConcerns = rawConcerns.map((item: LooseJson) => {
    if (typeof item === "string") {
      const parts = item.split(":");
      if (parts.length > 1) {
        return {
          title: parts[0].trim(),
          severity: "High",
          impact: parts.slice(1).join(":").trim(),
          evidence: "",
          reasoning: item,
        };
      }
      return {
        title: item,
        severity: "High",
        impact: "Potential risk to role fit or tenure stability",
        evidence: "",
        reasoning: item,
      };
    }
    return {
      title: item.title || item.concern || item.issue || "",
      severity: item.severity || item.priority || "High",
      impact: item.impact || item.risk || "",
      evidence: item.evidence || item.proof || "",
      reasoning: item.reasoning || item.full_reasoning || item.details || "",
    };
  });

  // Candidate Selling Points (Point 10)
  const rawSellingPoints = recruiterObj.candidate_selling_points || recruiterObj.bet_on || recruiterObj.strengths_to_bet_on || [];
  const normalizedSellingPoints = rawSellingPoints.map((item: LooseJson) => {
    if (typeof item === "string") {
      const parts = item.split(":");
      if (parts.length > 1) {
        return {
          strength: parts[0].trim(),
          businessValue: parts.slice(1).join(":").trim(),
          evidence: "",
          reasoning: item,
        };
      }
      return {
        strength: item,
        businessValue: "Strong alignment with core requirements",
        evidence: "",
        reasoning: item,
      };
    }
    return {
      strength: item.strength || item.title || item.name || "",
      businessValue: item.business_value || item.value || item.impact || "",
      evidence: item.evidence || item.proof || "",
      reasoning: item.reasoning || item.full_reasoning || item.details || "",
    };
  });

  // Interview Questions (Point 7)
  const rawQuestions = recruiterObj.interview_questions || [];
  const normalizedQuestions = rawQuestions.map((q: LooseJson) => {
    const probeStr = q.probe_instructions || q.probes || "";
    return {
      question: q.question_text || q.question || "",
      purpose: q.purpose || q.why_rationale || q.why || "",
      priority: q.priority || q.severity || "Medium",
      goodAnswer: q.good_answer || extractAnswerSection(probeStr, "GOOD answer:"),
      redFlags: q.red_flags || extractAnswerSection(probeStr, "RED FLAG answer:"),
      reasoning: q.reasoning || q.full_reasoning || probeStr || "",
    };
  });

  const candidate = {
    id: String(analysis.id || analysis.analysis_id || ""),
    candidate: name,
    email: email,
    jd: jd_title,
    date: date,
    overallScore: analysis.score ?? overviewObj.engine_scores?.skill_score,
    overallConfidence: globalContext.overall_confidence_score,

    skillIntelligence: {
      score: overviewObj.engine_scores?.skill_score ?? skillsObj.required_skills_match,
      confidence: skillsObj.confidence_score,
      verdict: skillsObj.summary_text ?? snapshotObj.resume_summary ?? "",
      skills: normalizedSkills,
      hiddenStrengths: skillsObj.hidden_strengths || skillsObj.insights?.hidden_strengths || snapshotObj.top_strengths || [],
      missingCritical: (skillsObj.missing_skills || skillsObj.missing_critical_skills || skillsObj.insights?.missing_critical_skills || [])
        .filter((s: LooseJson) => typeof s === 'string' && s.trim() && !s.toLowerCase().includes("no critical")),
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
      score: overviewObj.engine_scores?.authenticity_score ?? authObj.truthfulness_score,
      confidence: authObj.confidence_score,
      verdict: authObj.summary_text ?? "",
      truthfulness: authObj.truthfulness_score,
      patternAnalysis,
      verificationRequired,
      criticalFlags,
    },

    riskPrediction: {
      score: overviewObj.engine_scores?.stability_score ?? riskObj.confidence_score,
      confidence: riskObj.confidence_score,
      verdict: riskObj.summary_text ?? "",
      joiningRisk: riskObj.joining_score ?? riskObj.metrics?.joining?.score ?? undefined,
      earlyAttrition: riskObj.attrition_score ?? riskObj.metrics?.attrition?.score ?? undefined,
      offerDrop: riskObj.offer_drop_score ?? riskObj.metrics?.instability?.score ?? riskObj.metrics?.joining?.score ?? undefined,
      careerInstability: riskObj.career_instability_score ?? riskObj.metrics?.instability?.score ?? undefined,
      culturalMismatch: riskObj.cultural_score ?? riskObj.metrics?.cultural?.score ?? undefined,
      signals: riskObj.risk_signals || riskObj.signals || analysis.risks || [],
    },

    negotiation: {
      score: negotiationObj.score ?? negotiationObj.acceptance_probability,
      confidence: negotiationObj.confidence_score,
      verdict: negotiationObj.summary_text ?? "",
      acceptanceProbability: negotiationObj.acceptance_probability,
      counterOfferChance: negotiationObj.counter_offer_chance,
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
      confidence: marketObj.confidence_score,
      verdict: marketObj.summary_text ?? "",
      talentScarcity: marketObj.talent_scarcity ?? marketObj.scarcity_score ?? undefined,
      replacementDifficulty: marketObj.replacement_difficulty_score ?? undefined,
      hiringCompetition: marketObj.competition_score ?? undefined,
      demandTrend: marketObj.demand_trend_label || undefined,
      insights: marketObj.market_insights || [],
    },

    roleCompatibility: {
      score: overviewObj.engine_scores?.role_fit_score ?? roleObj.confidence_score,
      confidence: roleObj.confidence_score,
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
      classification: globalContext.overall_recommendation_label ?? snapshotObj.hiring_recommendation ?? analysis.hiring_recommendation,
      narrative: globalContext.executive_summary ?? snapshotObj.resume_summary ?? recruiterObj.executive_summary ?? "",
      successProbability: overviewObj.predictive_metrics?.success_probability ?? roleObj.success_probability,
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
      hiringStrategy: recruiterObj.hiring_strategy_text || recruiterObj.executive_summary || "",
      hiringStrategyDimension,
      offerBlueprint: offerBlueprintObj,
      probes: normalizedProbes,
      concerns: normalizedConcerns,
      sellingPoints: normalizedSellingPoints,
      interviewQuestions: normalizedQuestions,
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
  const pct = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : `${v}%`);
  const decisionMetrics: Metric[] = [
    { label: "Overall score", value: candidate.overallScore },
    { label: "Success probability", value: pct(d.successProbability) },
    { label: "Confidence", value: pct(candidate.overallConfidence) },
    ...(d.retentionProbability !== undefined && d.retentionProbability !== null ? [{ label: "Retention", value: pct(d.retentionProbability) }] : []),
    ...(d.rampUp ? [{ label: "Ramp-up", value: d.rampUp }] : []),
    ...(d.performanceBand ? [{ label: "Performance band", value: d.performanceBand }] : []),
  ];

  return (
    <Page>
      <PageHeader
        eyebrow="PIE · Analysis report"
        title={String(candidate.candidate || "Analysis report")}
        description={[candidate.jd, candidate.date].filter(Boolean).join(" · ")}
        back={{ label: "Back", onClick: () => navigate(-1) }}
        actions={
          <Button variant="outline" className="gap-1.5 print:hidden" onClick={() => window.print()}>
            <Download className="h-4 w-4" aria-hidden="true" /> Print / save PDF
          </Button>
        }
      />

      <InkPanel
        eyebrow="Hiring decision"
        title={d.classification ? String(d.classification) : "No decision yet"}
        description={d.narrative || undefined}
        actions={<HiringClassificationBadge classification={d.classification} size="lg" />}
        labelledBy="decision-heading"
      >
        <MetricGrid tone="ink" className="mt-6" items={decisionMetrics} />
      </InkPanel>

      {/* Engine navigation: stays in view while the long sections scroll. */}
      <div className="sticky top-0 z-20 -mx-1 bg-background/90 px-1 py-2 backdrop-blur print:hidden">
        <div className={cn(SEGMENT_LIST, "scrollbar-none flex")} role="group" aria-label="Report sections">
          {ENGINES.map(eng => {
            const Icon = eng.icon;
            const isActive = activeTab === eng.id;
            return (
              <button
                type="button"
                key={eng.id}
                onClick={() => setActiveTab(eng.id)}
                aria-pressed={isActive}
                className={cn(segmentClass(isActive), "inline-flex items-center gap-1.5 whitespace-nowrap px-3.5")}
              >
                <Icon className={cn("h-3.5 w-3.5", isActive && "text-primary")} aria-hidden="true" />
                {eng.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Panels */}
      <div className="space-y-4">
        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
              <Card className="xl:col-span-2">
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Brain className="h-3.5 w-3.5 text-primary" /> Intelligence Radar</CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-0">
                  <RadarChart data={radarData} series={[{ dataKey: "score", name: candidate.candidate, color: "hsl(var(--primary))" }]} height={240} />
                </CardContent>
              </Card>
              <Card className="xl:col-span-3">
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Target className="h-3.5 w-3.5 text-primary" /> Engine Scores</CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-0">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {engineGauges.map(g => (
                      <GaugeChart key={g.label} value={g.value} label={g.label} size={85} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Lightbulb className="h-3.5 w-3.5 text-primary" /> Key Decision Factors</CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-0">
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

        {/* 2. SKILLS TAB */}
        {activeTab === "skills" && (
          <div className="space-y-4">
            {/* Header & Verdict */}
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <Brain className="h-3.5 w-3.5 text-primary" /> Skill Intelligence Summary
                  </CardTitle>
                  <ConfidenceBadge confidence={candidate.skillIntelligence.confidence} />
                </div>
                {candidate.skillIntelligence.verdict && (
                  <p className="text-xs text-muted-foreground italic mt-1">"{candidate.skillIntelligence.verdict}"</p>
                )}
              </CardHeader>
            </Card>

            {/* Evaluated Skills Grid (2-columns on desktop) */}
            <Card>
              <CardHeader className="p-4 pb-2 border-b border-border/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <Target className="h-3.5 w-3.5 text-primary" /> Evaluated Competencies ({candidate.skillIntelligence.skills.length})
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {candidate.skillIntelligence.skills.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No skills evaluated.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {candidate.skillIntelligence.skills.map((s) => (
                      <div key={s.name} className="p-3.5 rounded-lg bg-secondary/30 border border-border/50 space-y-2.5 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="text-sm font-bold text-foreground leading-snug">{s.headline || s.name}</span>
                              <Badge variant={s.level === "Expert" || s.level === "Advanced" ? "default" : "secondary"} className="text-xs h-5 px-2">
                                {s.level}
                              </Badge>
                            </div>
                            {s.depth !== undefined && (
                              <span className="text-sm font-mono font-bold text-primary shrink-0">{s.depth}%</span>
                            )}
                          </div>

                          {s.depth !== undefined && (
                            <div className="h-2 rounded-full bg-secondary overflow-hidden">
                              <div
                                className={`h-full rounded-full motion-safe:transition-[width,left] motion-safe:duration-300 ${
                                  s.depth >= 80 ? "bg-success" : s.depth >= 60 ? "bg-primary" : s.depth >= 40 ? "bg-warning" : "bg-destructive"
                                }`}
                                style={{ width: `${Math.min(s.depth, 100)}%` }}
                              />
                            </div>
                          )}
                        </div>

                        {s.reasoning && (
                          <ExpandableText text={s.reasoning} label="full reasoning & details" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Certifications (Full Width) */}
            {candidate.skillIntelligence.certifications.length > 0 && (
              <Card>
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Award className="h-3.5 w-3.5 text-warning" /> Certifications</CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                  <div className="flex flex-wrap gap-2">
                    {candidate.skillIntelligence.certifications.map((c: string, idx: number) => (
                      <Badge key={idx} variant="outline" className="text-xs bg-card py-1 px-2.5">{c}</Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Project Competency Mapping (Full Width) */}
            {candidate.skillIntelligence.projectMapping.length > 0 && (
              <Card>
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><FolderGit2 className="h-3.5 w-3.5 text-primary" /> Project Competency Mapping</CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-3">
                  {groupProjectsByCompany(candidate.skillIntelligence.projectMapping).map((g: LooseJson, idx: number) => (
                    <div key={idx} className="p-3.5 rounded-lg bg-secondary/30 border border-border/50 space-y-2">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-primary shrink-0" />
                        <p className="text-sm font-bold text-foreground">{g.company}</p>
                      </div>

                      {g.projects.length > 0 && (
                        <div className="pl-6 space-y-1">
                          {g.projects.map((proj: string, pIdx: number) => (
                            <p key={pIdx} className="text-xs text-muted-foreground leading-relaxed flex items-start gap-1.5">
                              <span className="text-primary font-bold">•</span>
                              <span>{proj}</span>
                            </p>
                          ))}
                        </div>
                      )}

                      {g.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border/30">
                          {g.skills.map((sk: string, sIdx: number) => (
                            <Badge key={sIdx} variant="secondary" className="text-[10px] px-2 py-0.5">
                              {sk}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Hidden Strengths & Missing Critical side-by-side (Moved to Last) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" /> Hidden Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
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
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-destructive" /> Missing Critical
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                  {candidate.skillIntelligence.missingCritical.length === 0 ? (
                    <p className="text-xs text-success font-medium">No critical gaps ✓</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {candidate.skillIntelligence.missingCritical.map((s, i) => (
                        <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                          <AlertTriangle className="h-3 w-3 text-destructive-text mt-0.5 shrink-0" /> {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 3. RECRUITER DASHBOARD */}
        {activeTab === "recruiter" && (
          <div className="space-y-4">
            {/* Top Grid: Hiring Strategy & Offer Blueprint */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Hiring Strategy Card */}
              <Card className="h-full flex flex-col">
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <MessageSquare className="h-3.5 w-3.5 text-primary" /> Hiring Strategy
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1 flex-1 flex flex-col justify-between">
                  {candidate.recruiterInsights.hiringStrategy ? (
                    <div className="bg-secondary/40 rounded-lg p-3.5 border border-border/50 h-full">
                      <ExpandableText text={candidate.recruiterInsights.hiringStrategy} label="full strategy" />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground bg-secondary/30 rounded-lg p-3.5 italic">No hiring strategy provided.</p>
                  )}
                </CardContent>
              </Card>

              {/* Offer Blueprint Card */}
              {candidate.recruiterInsights.offerBlueprint ? (
                <Card className="border-primary/30 bg-primary/5 h-full">
                  <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                        <DollarSign className="h-3.5 w-3.5 text-primary" /> Offer Blueprint
                      </CardTitle>
                      {candidate.recruiterInsights.offerBlueprint.offer_urgency && (
                        <Badge variant="outline" className="text-[10px] bg-background">
                          {candidate.recruiterInsights.offerBlueprint.offer_urgency} Urgency
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-3">
                    {candidate.recruiterInsights.offerBlueprint.value_pitch && (
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Value Pitch:</span>
                        <p className="text-xs text-foreground leading-relaxed mt-0.5">{candidate.recruiterInsights.offerBlueprint.value_pitch}</p>
                      </div>
                    )}

                    {Array.isArray(candidate.recruiterInsights.offerBlueprint.key_leverage_points) && (
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Leverage Points:</span>
                        <ul className="mt-1 space-y-1">
                          {candidate.recruiterInsights.offerBlueprint.key_leverage_points.map((pt: string, idx: number) => (
                            <li key={idx} className="text-xs text-foreground flex items-start gap-1.5">
                              <ChevronRight className="h-3 w-3 text-primary mt-0.5 shrink-0" /> {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {Array.isArray(candidate.recruiterInsights.offerBlueprint.negotiation_tactics) && (
                      <div>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Negotiation Tactics:</span>
                        <ul className="mt-1 space-y-1">
                          {candidate.recruiterInsights.offerBlueprint.negotiation_tactics.map((tac: string, idx: number) => (
                            <li key={idx} className="text-xs text-foreground flex items-start gap-1.5">
                              <Lightbulb className="h-3 w-3 text-warning mt-0.5 shrink-0" /> {tac}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card className="h-full flex items-center justify-center p-6 border-dashed">
                  <p className="text-xs text-muted-foreground italic">No offer blueprint available.</p>
                </Card>
              )}
            </div>

            {/* Selling Points vs Candidate Concerns Side-by-Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Candidate Selling Points */}
              <Card className="border-success/30 bg-success/5">
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <CheckCircle2 className="h-4 w-4 text-success" /> Selling Points (Strengths to Bet On)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                  {candidate.recruiterInsights.sellingPoints.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No selling points identified.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {candidate.recruiterInsights.sellingPoints.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-card border border-success/20 space-y-1.5 shadow-xs">
                          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" /> {item.strength}
                          </h4>
                          {item.businessValue && (
                            <p className="text-xs text-foreground font-medium"><span className="text-muted-foreground font-normal">Business Value:</span> {item.businessValue}</p>
                          )}
                          {item.evidence && (
                            <p className="text-[11px] text-muted-foreground"><span className="font-semibold">Evidence:</span> {item.evidence}</p>
                          )}
                          {item.reasoning && (
                            <ExpandableText text={item.reasoning} label="full reasoning" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Candidate Concerns / Red Flags */}
              <Card className="border-destructive/30 bg-destructive/5">
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <AlertTriangle className="h-4 w-4 text-destructive-text" /> Candidate Concerns (Red Flags)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                  {candidate.recruiterInsights.concerns.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No candidate concerns identified.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {candidate.recruiterInsights.concerns.map((item, idx) => (
                        <div key={idx} className="p-3 rounded-lg bg-card border border-destructive/20 space-y-1.5 shadow-xs">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                              <AlertCircle className="h-3.5 w-3.5 text-destructive-text shrink-0" /> {item.title}
                            </h4>
                            {item.severity && (
                              <Badge variant={item.severity === "High" ? "destructive" : "outline"} className="text-[10px] h-4">
                                {item.severity}
                              </Badge>
                            )}
                          </div>
                          {item.impact && (
                            <p className="text-xs text-foreground"><span className="text-muted-foreground font-medium">Impact:</span> {item.impact}</p>
                          )}
                          {item.evidence && (
                            <p className="text-[11px] text-muted-foreground"><span className="font-semibold">Evidence:</span> {item.evidence}</p>
                          )}
                          {item.reasoning && (
                            <ExpandableText text={item.reasoning} label="full reasoning" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Probe Areas */}
            <Card className="border-info/30">
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                  <Target className="h-3.5 w-3.5 text-info" /> Probe Areas
                </CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.recruiterInsights.probes.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No probe areas identified.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {candidate.recruiterInsights.probes.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-info/5 border border-info/20 space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <ChevronRight className="h-3.5 w-3.5 text-info shrink-0" /> {item.title}
                          </h4>
                          {item.importance && (
                            <Badge variant={item.importance === "High" ? "destructive" : "secondary"} className="text-[10px] h-4">
                              {item.importance}
                            </Badge>
                          )}
                        </div>
                        {item.goal && (
                          <p className="text-xs text-foreground"><span className="text-muted-foreground font-medium">Goal:</span> {item.goal}</p>
                        )}
                        {item.reasoning && (
                          <ExpandableText text={item.reasoning} label="full reasoning" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Interview Questions Card */}
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><FileText className="h-3.5 w-3.5 text-primary" /> Interview Questions</CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-4">
                {candidate.recruiterInsights.interviewQuestions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">No interview questions generated.</p>
                ) : (
                  <Accordion type="single" collapsible className="w-full space-y-3">
                    {candidate.recruiterInsights.interviewQuestions.map((q, i) => (
                      <AccordionItem value={`item-${i}`} key={i} className="border border-border/60 bg-card rounded-xl shadow-xs overflow-hidden group">
                        <AccordionTrigger className="hover:no-underline hover:bg-secondary/40 px-5 py-4 transition-colors">
                          <div className="flex items-start gap-3 w-full pr-4 text-left">
                            <span className="text-primary font-bold whitespace-nowrap mt-0.5">Q{i + 1}</span>
                            <div className="flex-1 min-w-0">
                              <span className="text-sm font-semibold leading-relaxed text-foreground group-data-[state=open]:text-primary transition-colors">{q.question}</span>
                              {q.purpose && (
                                <p className="text-xs text-muted-foreground font-normal mt-0.5"><span className="font-semibold text-foreground">Purpose:</span> {q.purpose}</p>
                              )}
                            </div>
                            {q.priority && (
                              <Badge variant={q.priority === "High" ? "destructive" : "secondary"} className="text-[10px] h-4 shrink-0">
                                {q.priority} Priority
                              </Badge>
                            )}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-5 pb-5 pt-1">
                          <div className="ml-7 border-l-2 border-border/80 pl-4 py-1 space-y-4">
                            {q.goodAnswer && (
                              <div className="p-3 rounded-md bg-success/10 border border-success/20 space-y-1">
                                <span className="text-xs font-bold text-success flex items-center gap-1">
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Good Answer Indicators:
                                </span>
                                <p className="text-xs text-foreground leading-relaxed">{q.goodAnswer}</p>
                              </div>
                            )}

                            {q.redFlags && (
                              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 space-y-1">
                                <span className="text-xs font-bold text-destructive-text flex items-center gap-1">
                                  <AlertTriangle className="h-3.5 w-3.5" /> Red Flag Indicators:
                                </span>
                                <p className="text-xs text-foreground leading-relaxed">{q.redFlags}</p>
                              </div>
                            )}

                            {q.reasoning && (
                              <div>
                                <span className="text-[11px] font-bold text-muted-foreground uppercase">Reasoning & Probing Instructions:</span>
                                <ExpandableText text={q.reasoning} maxChars={180} label="full probing instructions" />
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 4. CAREER & TIMELINE TAB (Point 3: Use duration_months directly from backend) */}
        {activeTab === "career" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                  <Briefcase className="h-3.5 w-3.5 text-primary" /> Employment History & Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-3">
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
                      candidate.career.stability?.label === "Volatile" ? "text-destructive-text" :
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

            {/* Career Timeline with duration_months */}
            {candidate.career.timeline.length > 0 && (
              <Card>
                <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                    <History className="h-3.5 w-3.5 text-primary" /> Career Timeline
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                  <div className="space-y-3">
                    {candidate.career.timeline.map((item: LooseJson, idx: number) => (
                      <div key={idx} className="p-3 rounded-xl bg-card border border-border shadow-xs flex items-center justify-between gap-4">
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
                          <p className="text-[11px] text-muted-foreground font-medium">
                            {item.duration_months ? `${item.duration_months} mos` : ""} {item.role_level ? `(${item.role_level})` : ""}
                          </p>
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
                  <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                      <Award className="h-3.5 w-3.5 text-warning" /> Major Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-2">
                    {candidate.career.majorAchievements.map((ach: LooseJson, idx: number) => (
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
                  <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0">
                      <Globe className="h-3.5 w-3.5 text-info" /> Domain & Industry Exposure
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-(--panel-gutter) pb-5 pt-1 space-y-3">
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
                          {candidate.career.industryExperience.map((ind: LooseJson, idx: number) => (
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

        {/* 5. AUTHENTICITY TAB (Point 4: 3 separate sections: Pattern Analysis, Verification Required, Critical Flags) */}
        {activeTab === "authenticity" && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Shield className="h-3.5 w-3.5 text-primary" /> Authenticity Engine</CardTitle>
                  <ConfidenceBadge confidence={candidate.authenticity.confidence} />
                </div>
                {candidate.authenticity.verdict && (
                  <p className="text-xs text-muted-foreground italic mt-1">"{candidate.authenticity.verdict}"</p>
                )}
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-2">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <div className="shrink-0 flex justify-center w-full md:w-auto">
                    <GaugeChart value={candidate.authenticity.truthfulness} label="Truthfulness" size={120} />
                  </div>
                  <div className="flex-1 w-full space-y-1">
                    <h4 className="text-xs font-bold text-foreground">Truthfulness Rating</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {candidate.authenticity.truthfulness === undefined || candidate.authenticity.truthfulness === null ? "No truthfulness score in this report." :
                       candidate.authenticity.truthfulness >= 80 ? "High overall credibility with minimal formatting/timeline anomalies." :
                       candidate.authenticity.truthfulness >= 60 ? "Moderate credibility with notable timeline overlaps or minor discrepancies." :
                       "Low credibility due to multiple critical flags or unverified claims."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Section 1: Pattern Analysis */}
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-foreground">
                  <ChevronRight className="h-3.5 w-3.5 text-primary" /> Pattern Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.authenticity.patternAnalysis.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No pattern analysis observations detected.</p>
                ) : (
                  <div className="space-y-2">
                    {candidate.authenticity.patternAnalysis.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 p-2.5 rounded-lg bg-secondary/30 border border-border/40">
                        <ChevronRight className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                        <p className="text-xs text-foreground leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Section 2: Verification Required */}
            <Card className="border-info/20">
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-info">
                  <HelpCircle className="h-3.5 w-3.5 text-info" /> Verification Required
                </CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.authenticity.verificationRequired.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No specific verification checks required.</p>
                ) : (
                  <div className="space-y-2">
                    {candidate.authenticity.verificationRequired.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-2 p-2.5 rounded-lg bg-info/5 border border-info/20">
                        <HelpCircle className="h-3.5 w-3.5 text-info mt-0.5 shrink-0" />
                        <p className="text-xs text-foreground leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Section 3: Critical Flags */}
            <Card className="border-destructive/20">
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="text-sm flex items-center gap-2 text-destructive-text">
                  <AlertTriangle className="h-3.5 w-3.5 text-destructive-text" /> Critical Flags
                </CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.authenticity.criticalFlags.length === 0 ? (
                  <p className="text-xs text-success font-medium">No critical authenticity flags ✓</p>
                ) : (
                  <div className="space-y-2">
                    {candidate.authenticity.criticalFlags.map((flag, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                            <AlertTriangle className="h-3.5 w-3.5 text-destructive-text" /> {flag.section}
                          </span>
                          <Badge variant={flag.severity === "High" ? "destructive" : "secondary"} className="text-[10px] h-4">
                            {flag.severity}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{flag.issue}</p>
                        {flag.reasoning && (
                          <ExpandableText text={flag.reasoning} label="mitigation advice" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 6. RISK TAB */}
        {activeTab === "risk" && (
          <>
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><AlertTriangle className="h-3.5 w-3.5 text-primary" /> Risk Prediction</CardTitle>
                  <ConfidenceBadge confidence={candidate.riskPrediction.confidence} />
                </div>
                {candidate.riskPrediction.verdict && (
                  <p className="text-xs text-muted-foreground italic mt-1">"{candidate.riskPrediction.verdict}"</p>
                )}
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-2">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-5 [&>*:last-child]:col-span-2 md:[&>*:last-child]:col-span-1">
                  <RiskMeter label="Joining" value={candidate.riskPrediction.joiningRisk} />
                  <RiskMeter label="Attrition" value={candidate.riskPrediction.earlyAttrition} />
                  <RiskMeter label="Offer Drop" value={candidate.riskPrediction.offerDrop} />
                  <RiskMeter label="Instability" value={candidate.riskPrediction.careerInstability} />
                  <RiskMeter label="Cultural" value={candidate.riskPrediction.culturalMismatch} />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><AlertTriangle className="h-3.5 w-3.5 text-warning" /> Risk Signals</CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.riskPrediction.signals.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No risk signals detected.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {candidate.riskPrediction.signals.map((s, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-1.5 p-2.5 rounded-md bg-secondary/40 border border-border/40">
                        <AlertTriangle className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* 7. NEGOTIATION TAB */}
        {activeTab === "negotiation" && (
          <>
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><DollarSign className="h-3.5 w-3.5 text-primary" /> Negotiation Intelligence</CardTitle>
                  <ConfidenceBadge confidence={candidate.negotiation.confidence} />
                </div>
                {candidate.negotiation.verdict && (
                  <p className="text-xs text-muted-foreground italic mt-1">"{candidate.negotiation.verdict}"</p>
                )}
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-2">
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
                      candidate.negotiation.compensationAlignment ? "text-destructive-text" : "text-muted-foreground"
                    }`}>{candidate.negotiation.compensationAlignment || "N/A"}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">Alignment</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Lightbulb className="h-3.5 w-3.5 text-warning" /> Negotiation Insights</CardTitle>
              </CardHeader>
              <CardContent className="px-(--panel-gutter) pb-5 pt-1">
                {candidate.negotiation.insights.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No negotiation insights available.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {candidate.negotiation.insights.map((s, i) => (
                      <li key={i} className="text-xs text-foreground flex items-start gap-1.5 p-2 rounded-md bg-secondary/30">
                        <Lightbulb className="h-3.5 w-3.5 text-warning mt-0.5 shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}

        {/* 8. ROLE FIT TAB */}
        {activeTab === "role" && (
          <Card>
            <CardHeader className="px-(--panel-gutter) pt-5 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg [&>svg]:shrink-0"><Users className="h-3.5 w-3.5 text-primary" /> Role Compatibility</CardTitle>
                <ConfidenceBadge confidence={rc.confidence} />
              </div>
              {rc.verdict && <p className="text-xs text-muted-foreground italic mt-1">"{rc.verdict}"</p>}
              {rc.profileType && <Badge variant="outline" className="mt-2 text-xs">{rc.profileType}</Badge>}
            </CardHeader>
            <CardContent className="px-(--panel-gutter) pb-5 pt-2 space-y-4">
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
                        <span className={`transition-colors duration-150 ${isValAvailable && val < 50 ? "font-semibold text-foreground" : "text-muted-foreground text-[11px]"}`}>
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
                        <span className={`transition-colors duration-150 ${isValAvailable && val > 50 ? "font-semibold text-foreground" : "text-muted-foreground text-[11px]"}`}>
                          {isValAvailable && `(${val}%)`} {item.right}
                        </span>
                      </div>
                      
                      <div className="h-2 rounded-full bg-secondary relative">
                        <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-border -translate-x-1/2" />
                        {isValAvailable && (
                          <div
                            className="absolute top-0 bottom-0 bg-primary/30 rounded-full"
                            style={{
                              left: val > 50 ? "50%" : `${val}%`,
                              right: val > 50 ? `${100 - val}%` : "50%",
                            }}
                          />
                        )}
                        {isValAvailable && (
                          <div
                            className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-primary border-2 border-background shadow-md motion-safe:transition-[width,left] motion-safe:duration-300"
                            style={{ left: `calc(${val}% - 7px)` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <Separator />
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <GaugeChart value={rc.ownershipCapacity} label="Ownership" size={90} />
                <GaugeChart value={rc.learningAgility} label="Learning" size={90} />
                <GaugeChart value={rc.transitionSuccess} label="Transition" size={90} />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </Page>
  );
}
