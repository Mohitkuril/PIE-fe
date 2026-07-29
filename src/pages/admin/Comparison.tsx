import { useState, useMemo } from "react";
import RadarChart from "@/components/charts/RadarChart";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";
import ConfidenceBadge from "@/components/charts/ConfidenceBadge";
import { GitCompare, ArrowRight, Search, X, ChevronDown, Loader2, AlertTriangle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

const COLORS = ["hsl(221.2 83.2% 53.3%)", "hsl(142.1 76.2% 36.3%)", "hsl(262.1 83.3% 57.8%)", "hsl(24.6 95% 53.1%)"];

const mapAnalysisToCandidate = (analysis: any) => {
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

  let name = analysis.candidate_name || analysis.candidate || globalContext.candidate_name;
  if (!name && analysis.resume_file_name) {
    const base = analysis.resume_file_name.split("_")[0];
    name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
  }
  if (!name) name = "N/A";

  const email = analysis.candidate_email || analysis.email || "";
  const jd_title = analysis.job_title || analysis.jd || raw_json.job_title || globalContext.target_role || "N/A";

  const overallScore = analysis.score ?? overviewObj.engine_scores?.skill_score ?? 90;
  const overallConfidence = globalContext.overall_confidence_score ?? 85;

  const successProbability = overviewObj.predictive_metrics?.success_probability ?? 0;
  const performanceBand = overviewObj.predictive_metrics?.performance_band ?? "N/A";
  const rampUpWeeks = overviewObj.predictive_metrics?.ramp_up_time ?? 0;
  const retentionProbability = overviewObj.predictive_metrics?.retention_probability ?? 0;

  // Extract all 7 engine scores from overview.engine_scores or individual engine objects
  const skillScore = overviewObj.engine_scores?.skill_score ?? skillsObj.score ?? skillsObj.required_skills_match ?? 0;
  const roleScore = overviewObj.engine_scores?.role_fit_score ?? roleObj.score ?? 0;
  const levelFitScore = overviewObj.engine_scores?.level_fit_score ?? 0;
  const mustHaveScore = overviewObj.engine_scores?.must_have_score ?? 0;
  const stabilityScore = overviewObj.engine_scores?.stability_score ?? riskObj.score ?? 0;
  const additionalScore = overviewObj.engine_scores?.additional_score ?? negotiationObj.score ?? 0;
  const authenticityScore = overviewObj.engine_scores?.authenticity_score ?? authObj.truthfulness_score ?? 0;

  const rawDecision = globalContext.overall_recommendation_label 
    || analysis.decision 
    || analysis.hiring_recommendation 
    || "Hire";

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
    performanceBand,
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

export default function ComparisonPage() {
  const [selectedJdId, setSelectedJdId] = useState<string>("");
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [showSelector, setShowSelector] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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
    const matchJd = analysesList.filter((c: any) => {
      const cJdId = c.job_description_id || c.job_description?.id;
      const status = c.status || "SUCCESS";
      const isCompleted = status === "SUCCESS" || status === "COMPLETED";
      return Number(cJdId) === Number(selectedJdId) && isCompleted;
    });

    if (!search) return matchJd;
    const q = search.toLowerCase();
    return matchJd.filter((c: any) => {
      let name = c.candidate_name || c.candidate;
      if (!name && c.resume_file_name) {
        const base = c.resume_file_name.split("_")[0];
        name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
      }
      name = name || "";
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
  const { data: comparisonData, isLoading: isLoadingComp, isError: isErrorComp } = useQuery({
    queryKey: ["comparison-data", selectedJdId, selected],
    queryFn: () => adminApi.getComparison({
      job_description_id: Number(selectedJdId),
      analysis_request_ids: selected.map(Number),
    }),
    enabled: !!selectedJdId && selected.length >= 2 && selected.length <= 4,
  });

  const rawAnalyses = comparisonData?.data?.candidates 
    || comparisonData?.data?.analyses 
    || comparisonData?.data?.items 
    || comparisonData?.data 
    || [];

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
      const point: any = { subject: item.name };
      selectedCandidates.forEach(c => {
        point[c.candidate] = (c as any)[item.key] ?? 0;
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

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-primary" /> Candidate Comparison
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">Compare up to 4 candidates side-by-side</p>
      </div>

      {/* JD Dropdown and Selector Toggle */}
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-6 bg-card p-4 rounded-xl border border-border">
        <div className="flex-1 w-full md:w-auto">
          <Label className="text-xs font-semibold text-foreground mb-1.5 block">Select Job Description</Label>
          <Select value={selectedJdId} onValueChange={handleJdSelect} disabled={isLoadingJDs}>
            <SelectTrigger className="w-full md:w-[320px] bg-background">
              <SelectValue placeholder={isLoadingJDs ? "Loading JDs..." : "Choose a Job Description..."} />
            </SelectTrigger>
            <SelectContent>
              {jds.map((jd: any) => (
                <SelectItem key={jd.id} value={String(jd.id)}>
                  {jd.title} — {jd.department}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2 self-end w-full md:w-auto justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSelector(!showSelector)}
            className="gap-1.5 text-xs h-9"
            disabled={!selectedJdId}
          >
            <span>{selected.length} Selected</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showSelector ? "rotate-180" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Candidate selector panel */}
      {showSelector && selectedJdId && (
        <Card className="mb-6 animate-fade-in shadow-md">
          <CardContent className="p-3">
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search candidates by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs bg-background"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                  <X className="h-3 w-3 text-muted-foreground" />
                </button>
              )}
            </div>
            <ScrollArea className="max-h-48">
              {isLoadingCandidates ? (
                <div className="py-6 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-primary" />
                  Loading candidates...
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredCandidates.map((c: any) => {
                    let name = c.candidate_name || c.candidate;
                    if (!name && c.resume_file_name) {
                      const base = c.resume_file_name.split("_")[0];
                      name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
                    }
                    name = name || "N/A";
                    const idStr = String(c.id || c.analysis_id || c.resume_id);
                    const isChecked = selected.includes(idStr);

                    return (
                      <button
                        key={idStr}
                        onClick={() => toggleCandidate(idStr)}
                        disabled={!isChecked && selected.length >= 4}
                        className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-left transition-all text-xs ${
                          isChecked
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "hover:bg-secondary/80 text-foreground disabled:opacity-40"
                        }`}
                      >
                        <span className="font-medium flex-1">{name}</span>
                        <span className="text-[10px] opacity-70 truncate max-w-[200px]">{c.job_title || c.jd || "N/A"}</span>
                        <span className="font-mono text-[10px] font-bold">{c.score ?? c.overall_score ?? "-"}</span>
                      </button>
                    );
                  })}
                  {filteredCandidates.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">No candidates found for this Job Description</p>
                  )}
                </div>
              )}
            </ScrollArea>
            <p className="text-[10px] text-muted-foreground mt-2 text-center">
              {selected.length}/4 selected · {filteredCandidates.length} available candidates (min 2, max 4)
            </p>
          </CardContent>
        </Card>
      )}

      {/* Selected chips */}
      {selectedJdId && (
        <div className="flex flex-wrap gap-1.5 mb-6">
          {selected.map((id, index) => {
            const candidateInfo = analysesList.find((x: any) => String(x.id || x.analysis_id || x.resume_id) === id);
            let name = candidateInfo?.candidate_name || candidateInfo?.candidate;
            if (!name && candidateInfo?.resume_file_name) {
              const base = candidateInfo.resume_file_name.split("_")[0];
              name = base.replace(/\.(pdf|docx|doc|txt)$/i, "");
            }
            name = name || "Loading...";

            return (
              <Badge
                key={id}
                variant="outline"
                className="gap-1.5 cursor-pointer hover:bg-secondary/80 py-1 px-2.5 rounded-full border-border/80 transition-colors"
                onClick={() => toggleCandidate(id)}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                {name}
                <X className="h-3 w-3 ml-0.5 text-muted-foreground hover:text-foreground" />
              </Badge>
            );
          })}
        </div>
      )}

      {/* Main Content Area */}
      {!selectedJdId ? (
        <Card className="p-8 text-center text-muted-foreground border-dashed border-2 flex flex-col items-center justify-center min-h-[350px] bg-secondary/5 border-border/60">
          <GitCompare className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <h3 className="text-sm font-semibold text-foreground">Select Job Description</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Please choose a Job Description from the dropdown above to begin selecting and comparing candidates.
          </p>
        </Card>
      ) : selected.length < 2 ? (
        <Card className="p-8 text-center text-muted-foreground border-dashed border-2 flex flex-col items-center justify-center min-h-[350px] bg-secondary/5 border-border/60">
          <GitCompare className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <h3 className="text-sm font-semibold text-foreground">Select Candidates</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Select at least 2 candidates (up to a maximum of 4) under this Job Description from the selector menu to see comparison analytics.
          </p>
        </Card>
      ) : isLoadingComp ? (
        <Card className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center min-h-[350px] border border-border">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm font-medium">Fetching comparison details...</p>
          <p className="text-xs text-muted-foreground mt-1">This will only take a moment.</p>
        </Card>
      ) : isErrorComp ? (
        <Card className="p-8 text-center text-destructive border-destructive/20 bg-destructive/5 flex flex-col items-center justify-center min-h-[350px]">
          <AlertTriangle className="h-10 w-10 text-destructive mb-3" />
          <h3 className="text-sm font-semibold">Comparison Failed</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            We encountered an error loading the candidate comparison. Please verify that all selected candidates have completed their analysis successfully.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Radar */}
          <Card className="border-border">
            <CardHeader className="p-4 pb-2 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Intelligence Radar Comparison</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-4 flex justify-center">
              <div className="w-full max-w-2xl">
                <RadarChart data={radarData} series={radarSeries} height={350} />
              </div>
            </CardContent>
          </Card>

          {/* Candidate cards */}
          <div 
            className="grid gap-4" 
            style={{ 
              gridTemplateColumns: `repeat(${selectedCandidates.length}, minmax(0, 1fr))` 
            }}
          >
            {selectedCandidates.map((c, i) => (
              <Card
                key={c.id}
                className="hover:shadow-md transition-all border-border relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: COLORS[i] }} />
                <CardContent className="p-4 pt-5">
                  <div className="flex items-start justify-between mb-3 min-w-0 gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate text-foreground" title={c.candidate}>
                        {c.candidate}
                      </h3>
                      <p className="text-[10px] text-muted-foreground truncate">{c.email}</p>
                    </div>
                    <HiringClassificationBadge classification={c.decision} />
                  </div>

                  <div className="flex items-center gap-2 mb-4 bg-secondary/20 p-2 rounded-lg border border-border/40">
                    <span className="text-2xl font-black text-foreground">{c.overallScore}</span>
                    <div className="flex flex-col">
                      <span className="text-[8px] uppercase tracking-wider font-bold text-muted-foreground">Overall</span>
                      <ConfidenceBadge confidence={c.overallConfidence} />
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    {[
                      { label: "Skill", val: c.skillScore },
                      { label: "Role Fit", val: c.roleScore },
                      { label: "Level Fit", val: c.levelFitScore },
                      { label: "Must-Have", val: c.mustHaveScore },
                      { label: "Stability", val: c.stabilityScore },
                      { label: "Additional", val: c.additionalScore },
                      { label: "Authenticity", val: c.authenticityScore },
                    ].map(e => (
                      <div key={e.label} className="space-y-0.5">
                        <div className="flex justify-between text-[10px]">
                          <span className="text-muted-foreground font-medium">{e.label}</span>
                          <span className="font-bold text-foreground font-mono">{e.val}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-500 ${
                              e.val >= 80 ? "bg-success" : e.val >= 60 ? "bg-primary" : "bg-destructive"
                            }`} 
                            style={{ width: `${e.val}%` }} 
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-3 space-y-1.5 text-xs">
                    {[
                      { l: "Success Probability", v: `${c.successProbability}%` },
                      { l: "Ramp-Up Duration", v: typeof c.rampUpWeeks === 'number' || /^\d+$/.test(String(c.rampUpWeeks).trim()) ? `${c.rampUpWeeks}w` : String(c.rampUpWeeks) },
                      { l: "Retention Probability", v: `${c.retentionProbability}%` },
                    ].map(r => (
                      <div key={r.l} className="flex justify-between text-[10px]">
                        <span className="text-muted-foreground">{r.l}</span>
                        <span className="font-semibold text-foreground">{r.v}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    variant="ghost" 
                    className="mt-4 w-full text-[10px] h-8 gap-1 hover:bg-secondary text-primary font-bold border border-border/40"
                    onClick={() => {
                      const isUser = location.pathname.startsWith("/user");
                      navigate(`${isUser ? '/user' : '/admin'}/report/${c.id}${c.job_description_id ? '/' + c.job_description_id : ''}`);
                    }}
                  >
                    View Full Intelligence Report <ArrowRight className="h-3 w-3" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Table */}
          <Card className="border-border">
            <CardHeader className="p-4 pb-2 border-b border-border/60">
              <CardTitle className="text-sm font-semibold">Side-by-Side Decision Summary</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-3 py-3 text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">Metric</th>
                      {selectedCandidates.map((c, i) => (
                        <th key={c.id} className="text-center px-3 py-3 font-bold uppercase tracking-wider text-[10px]" style={{ color: COLORS[i] }}>
                          {c.candidate}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { metric: "Overall Score", key: "overallScore" },
                      { metric: "Hiring Decision", key: "decision" },
                      { metric: "Skill Match", key: "skillScore" },
                      { metric: "Role Fit", key: "roleScore" },
                      { metric: "Level Fit", key: "levelFitScore" },
                      { metric: "Must-Have Match", key: "mustHaveScore" },
                      { metric: "Stability Score", key: "stabilityScore" },
                      { metric: "Additional Context", key: "additionalScore" },
                      { metric: "Authenticity", key: "authenticityScore" },
                      { metric: "Success Probability", key: "successProbability" },
                      { metric: "Ramp-Up Duration", key: "rampUpWeeks" },
                      { metric: "Retention Probability", key: "retentionProbability" },
                    ].map((row, rIndex) => (
                      <tr 
                        key={row.metric} 
                        className={`border-b border-border last:border-0 hover:bg-secondary/20 transition-colors ${
                          rIndex % 2 === 0 ? "bg-secondary/5" : ""
                        }`}
                      >
                        <td className="px-3 py-2.5 font-medium text-muted-foreground">{row.metric}</td>
                        {selectedCandidates.map(c => {
                          let val = "";
                          if (row.key === "overallScore") val = `${c.overallScore}%`;
                          else if (row.key === "decision") val = c.decision;
                          else if (row.key === "rampUpWeeks") val = typeof c.rampUpWeeks === 'number' || /^\d+$/.test(String(c.rampUpWeeks).trim()) ? `${c.rampUpWeeks}w` : String(c.rampUpWeeks);
                          else if (row.key.endsWith("Score") || row.key.endsWith("Probability")) val = `${(c as any)[row.key]}%`;
                          else val = String((c as any)[row.key] ?? "-");

                          return (
                            <td key={c.id} className="text-center px-3 py-2.5 font-semibold text-foreground">
                              {val}
                            </td>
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
