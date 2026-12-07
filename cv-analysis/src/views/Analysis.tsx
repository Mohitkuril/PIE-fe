import { Upload, Brain, CheckCircle, Loader2, X, AlertTriangle, Briefcase, ChevronsUpDown, Check, Search, Coins, Clock } from "lucide-react";
import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Button, Field, FormError, Page, PageHeader, requiredError } from "@pie/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@pie/ui";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@pie/ui";
import { Label } from "@pie/ui";
import { Input } from "@pie/ui";
import { Textarea } from "@pie/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@pie/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import { Popover, PopoverContent, PopoverTrigger } from "@pie/ui";
import { useAuth } from "@pie/auth";
import type { JobDescription } from "@pie/api-client";

type ModalState = typeof initialModalState;

const initialModalState = {
  notice_period: "",
  offers_in_hand: "",
  actively_interviewing: false,
  current_ctc: "",
  expected_ctc: "",
  expected_salary_range: "",
  salary_alignment_label: "",
  truthfulness_bullets: "",
  suspicious_flags: "",
  scarcity_score: "",
  replacement_difficulty_score: "",
  competition_score: "",
  demand_trend_label: "",
  market_insights: "",
  offer_drop_score: "",
  offer_drop_label: "",
  joining_score: "",
  joining_label: "",
  cultural_score: "",
  cultural_label: "",
  risk_signals: "",
  hidden_strengths: "",
};

export default function AnalysisPage() {
  const queryClient = useQueryClient();
  // "Analyse CVs" on a job card opens this page with ?jd=<id> so the job is already picked.
  const [preselectedJD] = useState<number | "">(() => Number(new URLSearchParams(window.location.search).get("jd")) || "");
  const [step, setStep] = useState(preselectedJD ? 2 : 1);
  const [selectedJD, setSelectedJD] = useState<number | "">(preselectedJD);
  const [file, setFile] = useState<File | null>(null);
  const [resumeId, setResumeId] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [modalState, setModalState] = useState(initialModalState);
  const [searchJD, setSearchJD] = useState("");
  const [open, setOpen] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const { user } = useAuth();
  const isViewer = user?.originalRole?.toUpperCase() === "VIEWER";
  
  const [requestedRole, setRequestedRole] = useState("ANALYZER");
  const [upgradeReason, setUpgradeReason] = useState("");
  const [upgradeError, setUpgradeError] = useState<string | undefined>();
  const [requestSuccess, setRequestSuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const upgradeMutation = useMutation({
    mutationFn: (payload: { requested_role: string; reason: string }) => adminApi.requestRoleUpgrade(payload),
    onSuccess: () => {
      toast.success("Role upgrade request submitted successfully!");
      setRequestSuccess(true);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to submit upgrade request");
    }
  });

  const handleRequestUpgradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = requiredError(upgradeReason, "Reason");
    setUpgradeError(message ?? undefined);
    if (message) {
      document.getElementById("upgrade-reason")?.focus();
      return;
    }
    upgradeMutation.mutate({
      requested_role: requestedRole,
      reason: upgradeReason
    });
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);
    const isUser = location.pathname.startsWith("/user");
    navigate(isUser ? "/user/candidates" : "/admin/candidates");
  };

  const querySearch = searchJD || undefined;

  // Fetch JDs for dropdown
  const { data: jdsData, isLoading: isLoadingJDs } = useQuery({
    queryKey: ["admin-jds-dropdown", querySearch],
    queryFn: () => adminApi.getJDs(1, 100, querySearch, "OPEN"),
    enabled: !isViewer,
  });
  const jds = jdsData?.data?.items || jdsData?.data || jdsData || [];

  // Upload Resume Mutation
  const uploadMutation = useMutation({
    mutationFn: ({ jdId, f }: { jdId: number; f: File }) => adminApi.uploadResume(jdId, f),
    onSuccess: (res) => {
      const returnedId = res?.data?.id || res?.data?.resume_id || res?.id;
      setResumeId(returnedId);
      setStep(3);
      toast.success(`CV uploaded successfully!`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to upload CV");
      setFile(null); // Reset file so they can try again
    }
  });

  // Analyze Resume Mutation
  const analyzeMutation = useMutation({
    mutationFn: async ({ isSkip, resumeId, selectedJD, modalState }: { isSkip: boolean; resumeId: number; selectedJD: number; modalState: ModalState }) => {
      // 1. Build optional_data payload directly
      const optionalDataObj = {
        negotiation_intelligence: {
          notice_period: isSkip ? "" : String(modalState.notice_period),
          offers_in_hand: isSkip ? 0 : Number(modalState.offers_in_hand) || 0,
          actively_interviewing: isSkip ? false : Boolean(modalState.actively_interviewing),
          current_ctc: isSkip ? "" : String(modalState.current_ctc),
          expected_ctc: isSkip ? "" : String(modalState.expected_ctc),
          expected_salary_range: isSkip ? "" : String(modalState.expected_salary_range),
          salary_alignment_label: isSkip ? "" : String(modalState.salary_alignment_label)
        },
        authenticity_engine: {
          truthfulness_bullets: isSkip ? [] : String(modalState.truthfulness_bullets).split("\\n").map(s => s.trim()).filter(Boolean),
          suspicious_flags: isSkip ? [] : String(modalState.suspicious_flags).split("\\n").map(s => s.trim()).filter(Boolean)
        },
        market_intelligence: {
          scarcity_score: isSkip ? 0 : Number(modalState.scarcity_score) || 0,
          replacement_difficulty_score: isSkip ? 0 : Number(modalState.replacement_difficulty_score) || 0,
          competition_score: isSkip ? 0 : Number(modalState.competition_score) || 0,
          demand_trend_label: isSkip ? "" : String(modalState.demand_trend_label),
          market_insights: isSkip ? [] : String(modalState.market_insights).split("\\n").map(s => s.trim()).filter(Boolean)
        },
        risk_prediction: {
          offer_drop_score: isSkip ? 0 : Number(modalState.offer_drop_score) || 0,
          offer_drop_label: isSkip ? "" : String(modalState.offer_drop_label),
          joining_score: isSkip ? 0 : Number(modalState.joining_score) || 0,
          joining_label: isSkip ? "" : String(modalState.joining_label),
          cultural_score: isSkip ? 0 : Number(modalState.cultural_score) || 0,
          cultural_label: isSkip ? "" : String(modalState.cultural_label),
          risk_signals: isSkip ? [] : String(modalState.risk_signals).split("\\n").map(s => s.trim()).filter(Boolean)
        },
        skills_intelligence: {
          hidden_strengths: isSkip ? [] : String(modalState.hidden_strengths).split("\\n").map(s => s.trim()).filter(Boolean)
        }
      };

      // 2. Post directly to analysis/analyze
      const analyzePayload = {
        resume_id: resumeId,
        job_description_id: selectedJD,
        optional_data: optionalDataObj
      };

      return adminApi.analyzeResume(analyzePayload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-analyses"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-candidates"] });
      queryClient.invalidateQueries({ queryKey: ["admin-credit-balance"] });
      queryClient.invalidateQueries({ queryKey: ["credit-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["credit-ledger"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-unified"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      setShowSuccessModal(true);
    },
    onError: (err: Error) => {
      const msg = err.message || "Analysis failed";
      toast.error(msg);
    }
  });

  const handleJDSelect = (value: string) => {
    setSelectedJD(Number(value));
    setUploadError("");
    setStep(2);
    const jd = jds.find((j: JobDescription) => j.id === Number(value) || j.jd_id === Number(value));
    toast.success(`JD selected: ${jd?.title}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const valid = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!valid.includes(f.type)) {
      setUploadError("Please upload a PDF, DOC or DOCX file");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setUploadError("File size must be under 10MB");
      return;
    }
    if (!selectedJD) {
      setUploadError("Select a job description first");
      return;
    }
    setUploadError("");
    setFile(f);
    uploadMutation.mutate({ jdId: Number(selectedJD), f });
  };

  const handleRunAnalysis = () => {
    setShowModal(true);
  };

  const submitAnalysis = (isSkip: boolean) => {
    if (!resumeId || !selectedJD) {
      toast.error("Missing Resume ID or JD ID");
      return;
    }

    analyzeMutation.mutate({
      isSkip,
      resumeId: Number(resumeId),
      selectedJD: Number(selectedJD),
      modalState
    });
  };

  const selectedJDData = jds.find((j: JobDescription) => j.id === selectedJD || j.jd_id === selectedJD);

  if (isViewer) {
    return (
      <Page>
        <PageHeader eyebrow="PIE Screening" title="CV Analysis" description="Run deep hiring intelligence on a candidate's CV." />
        <Card className="max-w-xl">
          <CardHeader className="pt-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-warning/20 bg-warning/10">
              <AlertTriangle className="h-6 w-6 text-warning" aria-hidden="true" />
            </div>
            <CardTitle className="text-xl font-semibold tracking-tight text-foreground">Your role can't run analyses</CardTitle>
            <p className="text-sm text-muted-foreground mt-2 px-4">
              You have <strong>Viewer</strong> access, which can read reports but not run CV analysis. Ask your admin for an upgrade below.
            </p>
          </CardHeader>
          
          <CardContent className="px-6 pb-8 pt-4">
            {requestSuccess ? (
              <div role="status" className="rounded-xl border border-success/30 bg-success/15 p-5 text-center">
                <CheckCircle className="mx-auto mb-3 h-10 w-10 text-success" aria-hidden="true" />
                <h2 className="text-base font-semibold text-foreground">Request sent</h2>
                <p className="text-xs text-muted-foreground mt-1 px-2">
                  Your request to upgrade to <strong>{requestedRole === "ANALYZER" ? "Analyzer" : requestedRole === "ADMIN" ? "Admin" : "Viewer"}</strong> has been sent to the administrator. They will review and upgrade your account shortly.
                </p>
                <Button 
                  onClick={() => setRequestSuccess(false)} 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                >
                  Send another request
                </Button>
              </div>
            ) : (
              <form onSubmit={handleRequestUpgradeSubmit} noValidate className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="requested-role" className="text-sm font-medium text-foreground">
                    Role you need
                  </Label>
                  <Select value={requestedRole} onValueChange={setRequestedRole}>
                    <SelectTrigger id="requested-role" className="w-full bg-background border-border">
                      <SelectValue placeholder="Select role to request..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="VIEWER">Viewer</SelectItem>
                      <SelectItem value="ANALYZER">Analyzer</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <Field id="upgrade-reason" label="Why do you need it?" error={upgradeError} required>
                  <Textarea
                    placeholder="Why do you need access to run CV analysis and view full reports?"
                    className="h-28 text-sm resize-none bg-background border-border focus-visible:ring-primary/50"
                    value={upgradeReason}
                    onChange={e => { setUpgradeReason(e.target.value); setUpgradeError(undefined); }}
                  />
                </Field>
                
                <Button
                  type="submit"
                  loading={upgradeMutation.isPending}
                  className="mt-2 w-full"
                >
                  {upgradeMutation.isPending ? "Sending request…" : "Request access"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader eyebrow="PIE Screening" title="CV Analysis" description="Pick a job description, upload a CV, and get deep hiring intelligence." />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        {/* JD Selection */}
        <Card className={step === 1 ? "border-primary/60" : ""}>
          <CardHeader className="px-6 pb-3 pt-6">
            <CardTitle className="flex items-center gap-3 text-lg">
              <StepNumber n={1} done={step > 1} /> Job description
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6 pt-0">
            {selectedJDData ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-success/10 border border-success/20">
                <CheckCircle className="h-3.5 w-3.5 text-success" />
                <span className="text-sm text-foreground flex-1">{selectedJDData.title} — {selectedJDData.department}</span>
                <Button type="button" variant="ghost" size="sm" onClick={() => { setSelectedJD(""); setStep(1); setFile(null); setResumeId(null); }}>Change</Button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="analysis-jd" className="block text-sm font-medium text-foreground">Job description</Label>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      id="analysis-jd"
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="h-11 w-full justify-between rounded-lg bg-card font-normal text-muted-foreground hover:bg-card"
                      disabled={isLoadingJDs}
                    >
                      {selectedJD
                        ? jds.find((jd: JobDescription) => (jd.id || jd.jd_id) === selectedJD)?.title || "Selected JD..."
                        : isLoadingJDs ? "Loading jobs…" : "Choose a job description"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
                    <div className="flex flex-col w-full max-h-[300px] overflow-hidden rounded-md bg-popover text-popover-foreground">
                      <div className="flex items-center border-b border-border px-3">
                        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                          aria-label="Search job descriptions"
                          placeholder="Search by title or department…"
                          value={searchJD}
                          onChange={(e) => setSearchJD(e.target.value)}
                          className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden border-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                        {searchJD && (
                          <Button
                            variant="ghost"
                            size="icon" aria-label="Clear search"
                            onClick={() => setSearchJD("")}
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="flex-1 overflow-y-auto p-1 max-h-[220px]">
                        {isLoadingJDs ? (
                          <div className="py-6 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                            Loading...
                          </div>
                        ) : jds.length === 0 ? (
                          <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                            {searchJD ? "No job descriptions match your search." : "No job descriptions yet. Add one from Jobs first."}
                          </div>
                        ) : (
                          jds.map((jd: JobDescription) => {
                            const idVal = jd.id || jd.jd_id;
                            const isSelected = selectedJD === idVal;
                            return (
                              <button
                                type="button"
                                key={idVal}
                                aria-pressed={isSelected}
                                onClick={() => {
                                  handleJDSelect(String(idVal));
                                  setOpen(false);
                                }}
                                className={`relative flex min-h-10 w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground text-left ${
                                  isSelected ? "bg-accent text-accent-foreground font-medium" : ""
                                }`}
                              >
                                <div className="flex-1">
                                  <div className="font-medium text-foreground">{jd.title}</div>
                                  <div className="text-xs text-muted-foreground">{jd.department}</div>
                                </div>
                                {isSelected && (
                                  <Check className="ml-auto h-4 w-4 text-primary" />
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </CardContent>
        </Card>

        {/* CV Upload */}
        <Card className={`transition-colors ${step === 2 ? "border-primary/60" : ""} ${step < 2 ? "opacity-50" : ""}`} inert={step < 2} aria-disabled={step < 2}>
          <CardHeader className="px-6 pb-3 pt-6">
            <CardTitle className="flex items-center gap-3 text-lg">
              <StepNumber n={2} done={step > 2 && !!resumeId} /> Candidate CV
            </CardTitle>
          </CardHeader>
          <CardContent className="px-6 pb-6 pt-0">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleFileChange}
              className="hidden"
            />
            {file && !uploadMutation.isPending && resumeId ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-success/10 border border-success/20">
                <CheckCircle className="h-3.5 w-3.5 text-success" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-foreground block truncate">{file.name}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{(file.size / 1024).toFixed(0)} KB</span>
                </div>
                <Button type="button" variant="ghost" size="icon" className="h-9 w-9" aria-label="Remove CV" onClick={() => { setFile(null); setResumeId(null); setStep(2); if (fileRef.current) fileRef.current.value = ""; }}>
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ) : uploadMutation.isPending ? (
              <div role="status" className="flex items-center gap-3 rounded-md border border-border bg-secondary/50 px-3 py-4">
                <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
                <span className="text-sm text-foreground">Uploading CV…</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="block w-full cursor-pointer rounded-lg border-2 border-dashed border-border bg-background/60 p-10 text-center transition-colors hover:border-foreground/30"
              >
                <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-secondary text-foreground">
                  <Upload className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="block text-sm font-medium text-foreground">Choose a CV to upload</span>
                <span className="mt-1 block text-xs text-muted-foreground">PDF, DOC or DOCX, up to 10 MB</span>
              </button>
            )}
            <FormError className="mt-3">{uploadError}</FormError>
          </CardContent>
        </Card>

      </div>

      {/* Run panel: what is still missing, the one primary action, and the engines while they run. */}
      <aside aria-labelledby="run-heading" className="rounded-card bg-ink p-6 text-ink-foreground shadow-card lg:sticky lg:top-6">
        <p className="label-mono text-ink-muted">Ready check</p>
        <h2 id="run-heading" className="mt-2 font-display text-xl font-semibold">Run hiring intelligence</h2>
        <ol className="mt-5 space-y-3" aria-label="Progress">
          {["Select JD", "Upload CV", "Analyze"].map((s, i) => {
            const done = i + 1 < step || (i === 1 && !!resumeId);
            return (
              <li key={s} className="flex items-center gap-3" aria-current={i + 1 === step ? "step" : undefined}>
                <span className={`flex size-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                  done ? "bg-success text-success-foreground" : i + 1 === step ? "bg-primary text-primary-foreground" : "bg-white/10 text-ink-muted"
                }`}>
                  {done ? <CheckCircle className="h-3.5 w-3.5" aria-label="Done" /> : String(i + 1).padStart(2, "0")}
                </span>
                <span className={`text-sm font-medium ${i + 1 <= step ? "text-ink-foreground" : "text-ink-muted"}`}>{s}</span>
              </li>
            );
          })}
        </ol>

        <Button
          onClick={handleRunAnalysis}
          loading={analyzeMutation.isPending}
          disabled={!(step >= 3 && resumeId)}
          size="lg"
          className="mt-6 w-full gap-2"
        >
          {!analyzeMutation.isPending && <Brain className="h-4 w-4" aria-hidden="true" />}
          Run analysis
        </Button>
        {!(step >= 3 && resumeId) && (
          <p className="mt-2 text-xs text-ink-muted">{selectedJD ? "Upload the candidate's CV to continue." : "Pick a job description to start."}</p>
        )}

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="label-mono text-ink-muted">{analyzeMutation.isPending ? "Running now" : "What PIE checks"}</p>
          <ul className="mt-3 space-y-2" role={analyzeMutation.isPending ? "status" : undefined} aria-label={analyzeMutation.isPending ? "Analysis in progress" : undefined}>
            {["Skill Intelligence", "Role Compatibility", "Level Fit", "Must-Have Match", "Risk Prediction", "Authenticity Engine"].map((engine) => (
              <li key={engine} className="flex items-center gap-2.5 text-sm text-ink-foreground/90">
                {analyzeMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" />
                ) : (
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                )}
                <span className="flex-1">{engine}</span>
                {analyzeMutation.isPending && <span className="font-mono text-xs text-ink-muted">Processing…</span>}
              </li>
            ))}
          </ul>
        </div>
      </aside>
      </div>

      <Dialog open={showModal} onOpenChange={(open) => !analyzeMutation.isPending && setShowModal(open)}>
        <DialogContent 
          className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-background/95 backdrop-blur-xs border-border shadow-2xl"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="sticky top-0 z-10 bg-card border-b border-border px-6 py-5 shadow-xs flex items-start justify-between">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Brain className="h-6 w-6 text-primary" />
                Additional Candidate Context
              </DialogTitle>
              <DialogDescription className="text-sm mt-1.5 w-full text-muted-foreground">
                Adding negotiation context helps the AI provide a much more accurate evaluation of offer acceptance and compensation alignment. You can skip this step if you just want a standard resume analysis.
              </DialogDescription>
            </DialogHeader>
            <button aria-label="Close" 
              onClick={() => setShowModal(false)}
              className="p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 bg-secondary/5">
            {/* Negotiation Intelligence */}
            <div className="bg-card rounded-xl border border-border shadow-xs overflow-hidden">
              <div className="bg-primary/10 border-b border-primary/20 px-4 py-3 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">Negotiation Intelligence</h3>
              </div>
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Offers in Hand</Label>
                    <Input 
                      type="number"
                      min="0"
                      placeholder="Number of offers" 
                      className="h-9 text-sm bg-background"
                      value={modalState.offers_in_hand}
                      onChange={e => setModalState(p => ({ ...p, offers_in_hand: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Notice Period</Label>
                    <Input 
                      placeholder="e.g. 30 Days" 
                      className="h-9 text-sm bg-background"
                      value={modalState.notice_period}
                      onChange={e => setModalState(p => ({ ...p, notice_period: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Current CTC</Label>
                    <Input 
                      placeholder="e.g. $100k or 20 LPA" 
                      className="h-9 text-sm bg-background"
                      value={modalState.current_ctc}
                      onChange={e => setModalState(p => ({ ...p, current_ctc: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Expected CTC</Label>
                    <Input 
                      placeholder="e.g. $130k or 30 LPA" 
                      className="h-9 text-sm bg-background"
                      value={modalState.expected_ctc}
                      onChange={e => setModalState(p => ({ ...p, expected_ctc: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t border-border flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">Actively Interviewing?</Label>
                  <Select 
                    value={modalState.actively_interviewing ? "Yes" : "No"} 
                    onValueChange={v => setModalState(p => ({ ...p, actively_interviewing: v === "Yes" }))}
                  >
                    <SelectTrigger className="h-9 w-32 text-sm bg-background"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Yes">Yes</SelectItem>
                      <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Expected Salary Range</Label>
                    <Input 
                      placeholder="e.g. 35-45 LPA" 
                      className="h-9 text-sm bg-background"
                      value={modalState.expected_salary_range}
                      onChange={e => setModalState(p => ({ ...p, expected_salary_range: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Salary Alignment Label</Label>
                    <Select value={modalState.salary_alignment_label} onValueChange={v => setModalState(p => ({ ...p, salary_alignment_label: v }))}>
                      <SelectTrigger className="h-9 text-sm bg-background"><SelectValue placeholder="Select alignment..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Aligned">Aligned</SelectItem>
                        <SelectItem value="Underpaid">Underpaid</SelectItem>
                        <SelectItem value="Overpaid">Overpaid</SelectItem>
                        <SelectItem value="Highly Overpaid">Highly Overpaid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 z-10 bg-card border-t border-border px-6 py-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <DialogFooter className="flex items-center gap-3 sm:justify-between w-full">
              <Button 
                variant="ghost" 
                onClick={() => submitAnalysis(true)}
                disabled={analyzeMutation.isPending}
                className="text-muted-foreground hover:text-foreground"
              >
                Skip (Just Analyze CV)
              </Button>
              <Button 
                onClick={() => submitAnalysis(false)}
                disabled={analyzeMutation.isPending}
                size="lg"
                className="min-w-[160px] font-semibold shadow-md"
              >
                {analyzeMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "Submit Context & Analyze"}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showSuccessModal} onOpenChange={handleSuccessModalClose}>
        <DialogContent 
          className="max-w-md p-6 bg-background/95 backdrop-blur-md border-border shadow-2xl rounded-2xl animate-in fade-in zoom-in-95 duration-200"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader className="flex flex-col items-center text-center space-y-4">
            <div className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center border border-success/30 shadow-[0_0_20px_rgba(34,197,94,0.15)] animate-pulse">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <DialogTitle className="text-xl font-bold text-foreground tracking-tight">
              Analysis Initiated!
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground max-w-xs">
              Your candidate analysis request has been successfully queued.
            </DialogDescription>
          </DialogHeader>

          <div className="my-6 p-4 rounded-xl bg-secondary/30 border border-border/80 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                <Clock className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-foreground">Processing Time</p>
                <p className="text-[11px] text-muted-foreground">Takes about <span className="font-bold text-foreground">30 seconds</span> to analyze & compile.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-600 dark:text-yellow-500 border border-yellow-500/20">
                <Coins className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-foreground">Credits Deducted</p>
                <p className="text-[11px] text-muted-foreground"><span className="font-bold text-foreground">1 credit</span> has been used for this profile.</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              onClick={handleSuccessModalClose}
              className="w-full font-semibold shadow-md bg-primary hover:bg-primary/95 text-primary-foreground py-2.5 rounded-xl transition-all"
            >
              Go to Candidates
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  );
}

/** Mono step number for the CV Analysis cards; a tick once the step is done. */
function StepNumber({ n, done }: { n: number; done: boolean }) {
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold ${done ? "bg-success/12 text-success" : "bg-secondary text-foreground"}`}
      aria-hidden="true"
    >
      {done ? <CheckCircle className="h-4 w-4" /> : String(n).padStart(2, "0")}
    </span>
  );
}
