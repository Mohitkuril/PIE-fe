import { useState, useMemo } from "react";
import RadarChart from "@pie/ui/charts/RadarChart";
import HiringClassificationBadge from "@pie/ui/charts/HiringClassificationBadge";
import ConfidenceBadge from "@pie/ui/charts/ConfidenceBadge";
import { GitCompare, ArrowRight, Check, X, ChevronDown, Loader2, Users } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { BlockSkeleton, EmptyState, ErrorState, InkPanel, Page, PageHeader, SearchInput, SectionCard } from "@pie/ui";
import { Button } from "@pie/ui";
import { Label } from "@pie/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@pie/ui";
import { useQuery } from "@tanstack/react-query";
import { adminApi, parseComparePreselect } from "@pie/api-client";
import { toast } from "sonner";
import type { AnalysisRecord, JobDescription, LooseJson } from "@pie/api-client";

const COLORS = ["hsl(var(--primary))", "hsl(var(--info))", "hsl(var(--success))", "hsl(var(--warning))"];

type NumKey = "overallScore" | "skillScore" | "roleScore" | "levelFitScore" | "mustHaveScore" | "stabilityScore" | "additionalScore" | "authenticityScore" | "successProbability" | "retentionProbability";

const ROWS: { label: string; key: NumKey }[] = [
  { label: "Overall score", key: "overallScore" },
  { label: "Skill match", key: "skillScore" },
  { label: "Role fit", key: "roleScore" },
  { label: "Level fit", key: "levelFitScore" },
  { label: "Must-have match", key: "mustHaveScore" },
  { label: "Stability", key: "stabilityScore" },
  { label: "Additional context", key: "additionalScore" },
  { label: "Authenticity", key: "authenticityScore" },
  { label: "Success probability", key: "successProbability" },
  { label: "Retention probability", key: "retentionProbability" },
];

const num = (v: unknown) => (v === undefined || v === null || v === "" || Number.isNaN(Number(v)) ? undefined : Number(v));
const rampText = (v: unknown) => (v === undefined || v === null || v === "" ? "—" : /^\d+$/.test(String(v).trim()) ? `${v}w` : String(v));

/** Display name for an analysis: the parsed name, else the CV file name without its suffix. */
function candidateName(c: { candidate_name?: string | null; candidate?: string | null; resume_file_name?: string | null }): string {
  if (c.candidate_name || c.candidate) return String(c.candidate_name || c.candidate);
  return c.resume_file_name ? c.resume_file_name.split("_")[0].replace(/\.(pdf|docx|doc|txt)$/i, "") : "";
}

const mapAnalysisToCandidate = (analysis: LooseJson) => {
  let raw_json = analysis.raw_json || {};
  if (typeof raw_json === "string") {
    try {
      raw_json = JSON.parse(raw_json);
    } catch (e) {
      console.error("Failed to parse raw_json string", e);
      raw_json = {};
    }
  }

  const optData = analysis.optional_data || {};
  const globalContext = raw_json.global_context || optData.global_context || {};

  const overviewObj = {
    ...(optData.overview || {}),
    ...(raw_json.Overview || {}),
    ...(raw_json.overview || {}),
  };
  
  const skillsObj = {
    ...(optData.skills_intelligence || {}),
    ...(optData.skillsIntelligence || {}),
    ...(optData.skills_competencies || {}),
    ...(raw_json["Skills Intelligence"] || {}),
    ...(raw_json.skillsIntelligence || {}),
    ...(raw_json.skills_intelligence || {}),
    ...(raw_json.skills_competencies || {}),
  };

  const authObj = {
    ...(optData.authenticity_engine || {}),
    ...(optData.authenticityEngine || {}),
    ...(raw_json["Authenticity Engine"] || {}),
    ...(raw_json.authenticityEngine || {}),
    ...(raw_json.authenticity_engine || {}),
  };

  const riskObj = {
    ...(optData.risk_prediction || {}),
    ...(optData.riskPrediction || {}),
    ...(raw_json["Risk Prediction"] || {}),
    ...(raw_json.riskPrediction || {}),
    ...(raw_json.risk_prediction || {}),
  };

  const roleObj = {
    ...(optData.role_compatibility || {}),
    ...(optData.roleCompatibility || {}),
    ...(optData.role_fit || {}),
    ...(raw_json["Role Fit"] || {}),
    ...(raw_json.role_fit || {}),
    ...(raw_json.roleCompatibility || {}),
    ...(raw_json.role_compatibility || {}),
    ...(raw_json.role_fit_data || {}),
    ...(raw_json.role_fit_potential || {}),
  };

  const negotiationObj = {
    ...(optData.negotiation_intelligence || {}),
    ...(optData.negotiationIntelligence || {}),
    ...(raw_json["Negotiation Intelligence"] || {}),
    ...(raw_json.negotiationIntelligence || {}),
    ...(raw_json.negotiation_intelligence || {}),
  };

  const name = candidateName(analysis) || globalContext.candidate_name || "Unnamed candidate";

  const email = analysis.candidate_email || analysis.email || "";
  const jd_title = analysis.job_title || analysis.jd || raw_json.job_title || globalContext.target_role || "N/A";

  const overallScore = num(analysis.score ?? overviewObj.engine_scores?.skill_score);
  const overallConfidence = num(globalContext.overall_confidence_score);

  const successProbability = num(overviewObj.predictive_metrics?.success_probability);
  const rampUpWeeks = overviewObj.predictive_metrics?.ramp_up_time;
  const retentionProbability = num(overviewObj.predictive_metrics?.retention_probability);

  // Extract all 7 engine scores from overview.engine_scores or individual engine objects
  const skillScore = num(overviewObj.engine_scores?.skill_score ?? skillsObj.score ?? skillsObj.required_skills_match);
  const roleScore = num(overviewObj.engine_scores?.role_fit_score ?? roleObj.score);
  const levelFitScore = num(overviewObj.engine_scores?.level_fit_score);
  const mustHaveScore = num(overviewObj.engine_scores?.must_have_score);
  const stabilityScore = num(overviewObj.engine_scores?.stability_score ?? riskObj.score);
  const additionalScore = num(overviewObj.engine_scores?.additional_score ?? negotiationObj.score);
  const authenticityScore = num(overviewObj.engine_scores?.authenticity_score ?? authObj.truthfulness_score);

  const rawDecision = globalContext.overall_recommendation_label 
    || analysis.decision 
    || analysis.hiring_recommendation 
    || "N/A";

  return {
    id: String(analysis.id || analysis.analysis_id || analysis.resume_id || ""),
    candidate: name,
    email: email,
    jd: jd_title,
    job_description_id: analysis.job_description_id || analysis.job_description?.id,
    overallScore,
    overallConfidence,
    decision: rawDecision,
    successProbability,
    rampUpWeeks,
    retentionProbability,
    skillScore,
    roleScore,
    levelFitScore,
    mustHaveScore,
    stabilityScore,
    additionalScore,
    authenticityScore,
  };
};

type Compared = ReturnType<typeof mapAnalysisToCandidate>;

export default function ComparisonPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // Cross-flow: "Compare in PIE" from a Hire ATS role opens this page with ?jd=&analysis_ids= pre-selected.
  const [preselect] = useState(() => parseComparePreselect(location.search));
  const [selectedJdId, setSelectedJdId] = useState<string>(preselect.jdId);
  const [selected, setSelected] = useState<string[]>(preselect.jdId ? preselect.analysisIds : []);
  const [search, setSearch] = useState("");
  const [showSelector, setShowSelector] = useState(false);

  // Fetch JDs
  const { data: jdsData, isLoading: isLoadingJDs } = useQuery({
    queryKey: ["comparison-jds"],
    queryFn: () => adminApi.getJDs(1, 100, undefined, "OPEN"),
  });
  const jds = jdsData?.data?.items || jdsData?.data || [];

  // Fetch Candidates (analyses)
  const { data: candidatesData, isLoading: isLoadingCandidates } = useQuery({
    queryKey: ["comparison-candidates"],
    queryFn: () => adminApi.getAnalyses(1, 100),
    enabled: !!selectedJdId,
  });
  const analysesList = useMemo(() => {
    const res = candidatesData?.data || candidatesData || {};
    return res.items || res.results || res.analyses || (Array.isArray(res) ? res : []);
  }, [candidatesData]);

  // Filter candidates matching the selected JD and completed successfully
  const filteredCandidates = useMemo(() => {
    if (!selectedJdId) return [];
    const matchJd = analysesList.filter((c: AnalysisRecord) => {
      const cJdId = c.job_description_id || c.job_description?.id;
      const status = c.status || "SUCCESS";
      const isCompleted = status === "SUCCESS" || status === "COMPLETED";
      return Number(cJdId) === Number(selectedJdId) && isCompleted;
    });

    if (!search) return matchJd;
    const q = search.toLowerCase();
    return matchJd.filter((c: AnalysisRecord) => {
      const name = candidateName(c);
      const email = c.candidate_email || c.email || "";
      return name.toLowerCase().includes(q) || email.toLowerCase().includes(q);
    });
  }, [analysesList, selectedJdId, search]);

  const handleJdSelect = (jdId: string) => {
    setSelectedJdId(jdId);
    setSelected([]); // Clear candidates
    setShowSelector(true); // Open selector by default when a JD is chosen
  };

  const toggleCandidate = (id: string) => {
    setSelected(prev => {
      const isSelected = prev.includes(id);
      if (isSelected) {
        const next = prev.filter(x => x !== id);
        if (next.length < 2) {
          toast.info("Select at least 2 candidates to view comparison.");
        }
        return next;
      } else {
        if (prev.length >= 4) {
          toast.warning("You can select up to 4 candidates to compare.");
          return prev;
        }
        return [...prev, id];
      }
    });
  };

  // Fetch Comparison details from backend
  const { data: comparisonData, isLoading: isLoadingComp, isError: isErrorComp, error: compError, refetch: refetchComp } = useQuery({
    queryKey: ["comparison-data", selectedJdId, selected],
    queryFn: () => adminApi.getComparison({
      job_description_id: Number(selectedJdId),
      analysis_request_ids: selected.map(Number),
    }),
    enabled: !!selectedJdId && selected.length >= 2 && selected.length <= 4,
  });

  const rawAnalyses = useMemo(() => comparisonData?.data?.candidates 
    || comparisonData?.data?.analyses 
    || comparisonData?.data?.items 
    || comparisonData?.data 
    || [], [comparisonData]);

  const selectedCandidates = useMemo(() => {
    if (selected.length < 2 || !Array.isArray(rawAnalyses)) return [];
    return rawAnalyses.map(mapAnalysisToCandidate);
  }, [rawAnalyses, selected]);

  const radarData = useMemo(() => {
    if (selectedCandidates.length === 0) return [];
    return [
      { name: "Skill", key: "skillScore" },
      { name: "Role Fit", key: "roleScore" },
      { name: "Level Fit", key: "levelFitScore" },
      { name: "Must-Have", key: "mustHaveScore" },
      { name: "Stability", key: "stabilityScore" },
      { name: "Additional", key: "additionalScore" },
      { name: "Authenticity", key: "authenticityScore" },
    ].map(item => {
      const point: { subject: string; [key: string]: string | number } = { subject: item.name };
      selectedCandidates.forEach(c => {
        point[c.candidate] = c[item.key as NumKey] ?? 0;
      });
      return point;
    });
  }, [selectedCandidates]);

  const radarSeries = useMemo(() => {
    return selectedCandidates.map((c, i) => ({
      dataKey: c.candidate,
      name: c.candidate,
      color: COLORS[i],
      fillOpacity: 0.1,
    }));
  }, [selectedCandidates]);

  const isUser = location.pathname.startsWith("/user");
  const openReport = (c: Compared) => navigate(`${isUser ? "/user" : "/admin"}/report/${c.id}${c.job_description_id ? "/" + c.job_description_id : ""}`);
  const best = (key: NumKey) => {
    const values = selectedCandidates.map((c) => c[key]).filter((v): v is number => v !== undefined);
    return values.length > 1 ? Math.max(...values) : undefined;
  };
  const leader = [...selectedCandidates].filter((c) => c.overallScore !== undefined).sort((a, b) => (b.overallScore ?? 0) - (a.overallScore ?? 0))[0];

  return (
    <Page>
      <PageHeader eyebrow="PIE · Compare" title="Candidate Comparison" description="Pick a job, then choose 2 to 4 of its candidates to compare side by side." />

      <section aria-label="Comparison setup" className="grid min-w-0 grid-cols-1 items-end gap-4 rounded-card border border-border bg-card p-4 shadow-card sm:p-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <Label htmlFor="compare-jd" className="label-mono mb-2 block text-muted-foreground">Step 1 · Job description</Label>
          <Select value={selectedJdId} onValueChange={handleJdSelect} disabled={isLoadingJDs}>
            <SelectTrigger id="compare-jd" className="w-full [&>span]:min-w-0 [&>span]:truncate">
              <SelectValue placeholder={isLoadingJDs ? "Loading jobs…" : jds.length === 0 ? "No job descriptions yet" : "Choose a job description"} />
            </SelectTrigger>
            <SelectContent className="w-(--radix-select-trigger-width)">
              {jds.map((jd: JobDescription) => (
                <SelectItem key={jd.id} value={String(jd.id)}>
                  {[jd.title, jd.department].filter(Boolean).join(" · ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <span className="label-mono text-muted-foreground">Step 2 · Candidates</span>
          <Button
            variant={selectedJdId && selected.length < 2 ? "default" : "outline"}
            onClick={() => setShowSelector(!showSelector)}
            className="h-auto min-h-10 gap-1.5 whitespace-normal px-3 md:px-5"
            disabled={!selectedJdId}
            aria-expanded={showSelector}
            aria-controls="compare-candidate-picker"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>Choose candidates ({selected.length} of 4)</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showSelector ? "rotate-180" : ""}`} aria-hidden="true" />
          </Button>
        </div>
      </section>

      {showSelector && selectedJdId && (
        <section id="compare-candidate-picker" aria-label="Candidate picker" className="min-w-0 rounded-card border border-border bg-card p-4 shadow-card motion-safe:animate-fade-in sm:p-6">
          <SearchInput className="mb-2 sm:max-w-none" label="Search candidates" placeholder="Search by name or email…" value={search} onChange={setSearch} />
          <div className="max-h-60 overflow-y-auto overscroll-contain">
            {isLoadingCandidates ? (
              <div className="flex items-center justify-center gap-2 py-6 text-center text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
                Loading candidates…
              </div>
            ) : (
              <div className="space-y-1">
                {filteredCandidates.map((c: AnalysisRecord) => {
                  const name = candidateName(c) || "Unnamed candidate";
                  const idStr = String(c.id || c.analysis_id || c.resume_id);
                  const isChecked = selected.includes(idStr);
                  return (
                    <button
                      key={idStr}
                      type="button"
                      onClick={() => toggleCandidate(idStr)}
                      disabled={!isChecked && selected.length >= 4}
                      aria-pressed={isChecked}
                      className={`grid min-h-11 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)_auto] ${
                        isChecked ? "bg-primary/10 text-foreground" : "text-foreground hover:bg-secondary/80 disabled:opacity-50"
                      }`}
                    >
                      <span aria-hidden="true" className={`row-span-2 grid size-5 place-items-center rounded-full border sm:row-span-1 ${isChecked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card"}`}>
                        {isChecked && <Check className="size-3.5" />}
                      </span>
                      <span className="truncate font-semibold" title={name}>{name}</span>
                      <span className="col-start-2 row-start-2 truncate text-xs text-muted-foreground sm:col-auto sm:row-auto">{c.job_title || c.jd || "No job linked"}</span>
                      <span className="row-span-2 font-mono text-xs font-semibold tabular-nums sm:row-span-1">{c.score ?? c.overall_score ?? "—"}</span>
                    </button>
                  );
                })}
                {filteredCandidates.length === 0 && (
                  <p className="py-4 text-center text-sm text-muted-foreground">{search ? "No candidates match your search." : "No analysed candidates for this job yet."}</p>
                )}
              </div>
            )}
          </div>
          <p className="mt-2 text-center font-mono text-xs text-muted-foreground" aria-live="polite">
            {selected.length} of 4 selected · {filteredCandidates.length} available · pick at least 2
          </p>
        </section>
      )}

      {selectedJdId && selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Selected candidates">
          {selected.map((id, index) => {
            const info = analysesList.find((x: AnalysisRecord) => String(x.id || x.analysis_id || x.resume_id) === id);
            const name = (info && candidateName(info)) || "Loading…";
            return (
              <button
                type="button"
                key={id}
                aria-label={`Remove ${name} from comparison`}
                className="inline-flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:border-foreground/25"
                onClick={() => toggleCandidate(id)}
              >
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index] }} aria-hidden="true" />
                <span className="truncate">{name}</span>
                <X className="ml-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}

      {!selectedJdId ? (
        <SectionCard className="border-dashed">
          <EmptyState icon={GitCompare} title="Step 1: choose a job description" description="Comparison works between candidates analysed against the same job." className="min-h-[300px]" />
        </SectionCard>
      ) : selected.length < 2 ? (
        <SectionCard className="border-dashed">
          <EmptyState
            icon={Users}
            title={`Step 2: choose ${selected.length === 1 ? "1 more candidate" : "2 to 4 candidates"}`}
            description="You'll see their scores, radar and strengths side by side."
            action={!showSelector && <Button size="sm" onClick={() => setShowSelector(true)}>Choose candidates</Button>}
            className="min-h-[300px]"
          />
        </SectionCard>
      ) : isLoadingComp ? (
        <BlockSkeleton count={2} className="sm:grid-cols-1 lg:grid-cols-1 [&>*]:h-64" />
      ) : isErrorComp ? (
        <SectionCard>
          <ErrorState
            title="Couldn't compare these candidates"
            error={compError instanceof Error && compError.message ? compError : "Check that every selected candidate has finished analysis, then try again."}
            onRetry={() => refetchComp()}
            className="min-h-[300px]"
          />
        </SectionCard>
      ) : (
        <>
          <InkPanel
            eyebrow="Head to head"
            title={leader ? `${leader.candidate} leads on overall score` : "Side by side"}
            labelledBy="compare-heading"
          >
            <div
              className="mt-6 grid grid-cols-1 gap-px border-t border-white/10 bg-white/10 sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2 xl:[grid-template-columns:var(--cols)] xl:[&>*:last-child:nth-child(odd)]:col-span-1"
              style={{ "--cols": `repeat(${selectedCandidates.length}, minmax(0, 1fr))` } as React.CSSProperties}
            >
              {selectedCandidates.map((c, i) => (
                <div key={c.id} className="flex min-w-0 flex-col gap-3 bg-ink px-4 py-5 sm:px-6">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i] }} aria-hidden="true" />
                    <p className="truncate text-sm font-semibold" title={c.candidate}>{c.candidate}</p>
                  </div>
                  <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                    <span className="font-display text-[40px] font-semibold leading-none tabular-nums">{c.overallScore ?? "—"}</span>
                    <span className="label-mono pb-1 text-ink-muted">overall</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <HiringClassificationBadge classification={c.decision} />
                    <ConfidenceBadge confidence={c.overallConfidence} />
                  </div>
                  <button
                    type="button"
                    onClick={() => openReport(c)}
                    className="mt-auto inline-flex min-h-9 w-fit cursor-pointer items-center gap-1.5 rounded-sm text-sm font-semibold text-ink-foreground hover:underline"
                  >
                    Open full report <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </InkPanel>

          <div className="grid gap-6 xl:grid-cols-5">
            <SectionCard title="Intelligence radar" className="xl:col-span-2">
              <div className="p-4">
                <RadarChart data={radarData} series={radarSeries} height={340} />
              </div>
            </SectionCard>

            <SectionCard title="Score by engine" description="The highest score in each row is shown in green" className="xl:col-span-3">
              <div className="overflow-x-auto">
                <table className="data-table min-w-[560px]">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {selectedCandidates.map((c, i) => (
                        <th key={c.id} className="text-right">
                          <span className="inline-flex max-w-[160px] items-center gap-1.5">
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[i] }} aria-hidden="true" />
                            <span className="truncate">{c.candidate}</span>
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROWS.map((row) => {
                      const top = best(row.key);
                      return (
                        <tr key={row.key}>
                          <td className="text-sm text-muted-foreground">{row.label}</td>
                          {selectedCandidates.map((c) => {
                            const v = c[row.key];
                            return (
                              <td key={c.id} className={`text-right font-mono text-sm ${v !== undefined && v === top ? "font-semibold text-success" : "text-foreground"}`}>
                                {v === undefined ? "—" : `${v}%`}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    <tr>
                      <td className="text-sm text-muted-foreground">Ramp-up</td>
                      {selectedCandidates.map((c) => <td key={c.id} className="text-right font-mono text-sm text-foreground">{rampText(c.rampUpWeeks)}</td>)}
                    </tr>
                    <tr>
                      <td className="text-sm text-muted-foreground">Decision</td>
                      {selectedCandidates.map((c) => <td key={c.id} className="text-right"><HiringClassificationBadge classification={c.decision} /></td>)}
                    </tr>
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        </>
      )}
    </Page>
  );
}
