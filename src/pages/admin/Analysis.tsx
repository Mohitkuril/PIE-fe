import { Upload, Brain, FileText, ArrowRight, CheckCircle, Loader2, X, AlertTriangle, Briefcase, TrendingUp, ShieldCheck, ChevronsUpDown, Check, Search, Coins, Clock } from "lucide-react";
import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/contexts/AuthContext";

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
  const [step, setStep] = useState(1);
  const [selectedJD, setSelectedJD] = useState<number | "">("");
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
  const [requestSuccess, setRequestSuccess] = useState(false);

  const upgradeMutation = useMutation({
    mutationFn: (payload: { requested_role: string; reason: string }) => adminApi.requestRoleUpgrade(payload),
    onSuccess: () => {
      toast.success("Role upgrade request submitted successfully!");
      setRequestSuccess(true);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit upgrade request");
    }
  });

  const handleRequestUpgradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upgradeReason.trim()) {
      toast.error("Please provide a reason for the upgrade request");
      return;
    }
    upgradeMutation.mutate({
      requested_role: requestedRole,
      reason: upgradeReason
    });
  };

  if (isViewer) {
    return (
      <div className="p-4 lg:p-6 animate-fade-in max-w-xl mx-auto flex flex-col justify-center min-h-[80vh]">
        <Card className="border-border shadow-lg relative overflow-hidden backdrop-blur-sm bg-card/60">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-warning via-primary to-info" />
          <CardHeader className="text-center pt-8">
            <div className="h-14 w-14 rounded-full bg-warning/10 border border-warning/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <AlertTriangle className="h-6 w-6 text-warning" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-foreground">Access Restricted</CardTitle>
            <p className="text-sm text-muted-foreground mt-2 px-4">
              You currently have <strong>Viewer</strong> privileges. CV Analysis and running intelligence reports are restricted for your role.
            </p>
          </CardHeader>
          
          <CardContent className="px-6 pb-8 pt-4">
            {requestSuccess ? (
              <div className="rounded-xl bg-success/15 border border-success/30 p-5 text-center animate-scale-in">
                <CheckCircle className="h-10 w-10 text-success mx-auto mb-3" />
                <h4 className="text-base font-semibold text-foreground">Upgrade Request Submitted</h4>
                <p className="text-xs text-muted-foreground mt-1 px-2">
                  Your request to upgrade to <strong>{requestedRole === "ANALYZER" ? "Analyzer" : requestedRole === "ADMIN" ? "Admin" : "Viewer"}</strong> has been sent to the administrator. They will review and upgrade your account shortly.
                </p>
                <Button 
                  onClick={() => setRequestSuccess(false)} 
                  variant="outline" 
                  size="sm" 
                  className="mt-4"
                >
                  Submit Another Request
                </Button>
              </div>
            ) : (
              <form onSubmit={handleRequestUpgradeSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="requested-role" className="text-xs font-semibold text-foreground">
                    Requested Role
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
                
                <div className="space-y-1.5">
                  <Label htmlFor="upgrade-reason" className="text-xs font-semibold text-foreground">
                    Reason for Request
                  </Label>
                  <Textarea 
                    id="upgrade-reason"
                    placeholder="Describe why you need access to run CV analysis and view full reports..." 
                    className="h-28 text-sm resize-none bg-background border-border focus-visible:ring-primary/50"
                    value={upgradeReason}
                    onChange={e => setUpgradeReason(e.target.value)}
                  />
                </div>
                
                <Button 
                  type="submit" 
                  disabled={upgradeMutation.isPending} 
                  className="w-full font-semibold shadow-md bg-primary hover:bg-primary/95 text-primary-foreground mt-2 py-2.5 rounded-xl transition-all"
                >
                  {upgradeMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting Request...
                    </>
                  ) : (
                    "Request Access Upgrade"
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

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
    onError: (err: any) => {
      toast.error(err.message || "Failed to upload CV");
      setFile(null); // Reset file so they can try again
    }
  });

  // Analyze Resume Mutation
  const analyzeMutation = useMutation({
    mutationFn: async ({ isSkip, resumeId, selectedJD, modalState }: { isSkip: boolean; resumeId: number; selectedJD: number; modalState: any }) => {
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
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setShowModal(false);
      setShowSuccessModal(true);
    },
    onError: (err: any) => {
      const msg = err.message || "Analysis failed";
      toast.error(msg);
    }
  });

  const handleJDSelect = (value: string) => {
    setSelectedJD(Number(value));
    setStep(2);
    const jd = jds.find((j: any) => j.id === Number(value) || j.jd_id === Number(value));
    toast.success(`JD selected: ${jd?.title}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const valid = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (!valid.includes(f.type)) {
      toast.error("Please upload PDF, DOC, or DOCX files only");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB");
      return;
    }
    if (!selectedJD) {
      toast.error("Please select a JD first");
      return;
    }
    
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

  const selectedJDData = jds.find((j: any) => j.id === selectedJD || j.jd_id === selectedJD);

  return (
    <div className="p-4 lg:p-6 animate-fade-in max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">CV Analysis</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Upload JD and CV for deep hiring intelligence</p>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {["Select JD", "Upload CV", "Analyze"].map((s, i) => (
          <div key={s} className="flex items-center gap-1.5">
            <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
              i + 1 < step ? "bg-success text-success-foreground" :
              i + 1 === step ? "bg-primary text-primary-foreground" :
              "bg-secondary text-muted-foreground"
            }`}>
              {i + 1 < step ? <CheckCircle className="h-3.5 w-3.5" /> : i + 1}
            </div>
            <span className={`text-xs font-medium ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
            {i < 2 && <ArrowRight className="h-3 w-3 text-muted-foreground mx-0.5" />}
          </div>
        ))}
      </div>

      <div className="space-y-4">
        {/* JD Selection */}
        <Card className={step === 1 ? "border-primary" : ""}>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-3.5 w-3.5 text-primary" /> Job Description
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            {selectedJDData ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-success/10 border border-success/20">
                <CheckCircle className="h-3.5 w-3.5 text-success" />
                <span className="text-sm text-foreground flex-1">{selectedJDData.title} — {selectedJDData.department}</span>
                <button onClick={() => { setSelectedJD(""); setStep(1); setFile(null); setResumeId(null); }} className="text-xs text-muted-foreground hover:text-foreground">Change</button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground block">Select a Job Description</Label>
                <Popover open={open} onOpenChange={setOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      className="w-full justify-between font-normal text-muted-foreground bg-background hover:bg-background border-border/80"
                      disabled={isLoadingJDs}
                    >
                      {selectedJD
                        ? jds.find((jd: any) => (jd.id || jd.jd_id) === selectedJD)?.title || "Selected JD..."
                        : "Choose a JD..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                    <div className="flex flex-col w-full max-h-[300px] overflow-hidden rounded-md bg-popover text-popover-foreground">
                      <div className="flex items-center border-b border-border px-3">
                        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                        <Input
                          placeholder="Search by title or department..."
                          value={searchJD}
                          onChange={(e) => setSearchJD(e.target.value)}
                          className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                        {searchJD && (
                          <Button
                            variant="ghost"
                            size="icon"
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
                          <div className="py-6 text-center text-sm text-muted-foreground">
                            No JDs found.
                          </div>
                        ) : (
                          jds.map((jd: any) => {
                            const idVal = jd.id || jd.jd_id;
                            const isSelected = selectedJD === idVal;
                            return (
                              <button
                                key={idVal}
                                onClick={() => {
                                  handleJDSelect(String(idVal));
                                  setOpen(false);
                                }}
                                className={`relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground text-left ${
                                  isSelected ? "bg-accent text-accent-foreground font-medium" : ""
                                }`}
                              >
                                <div className="flex-1">
                                  <div className="font-medium text-foreground">{jd.title}</div>
                                  <div className="text-[10px] text-muted-foreground">{jd.department}</div>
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
        <Card className={`transition-all ${step === 2 ? "border-primary" : ""} ${step < 2 ? "opacity-50 pointer-events-none" : ""}`}>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Upload className="h-3.5 w-3.5 text-primary" /> Candidate CV
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-2">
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
                  <span className="text-[10px] text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
                </div>
                <button onClick={() => { setFile(null); setResumeId(null); setStep(2); if (fileRef.current) fileRef.current.value = ""; }} className="text-xs text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : uploadMutation.isPending ? (
              <div className="flex items-center gap-3 px-3 py-4 rounded-md bg-secondary/50 border border-border">
                <Loader2 className="h-5 w-5 text-primary animate-spin" />
                <span className="text-sm text-foreground">Uploading resume and initializing context...</span>
              </div>
            ) : (
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/40 transition-all"
              >
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-foreground font-medium">Click to upload CV</p>
                <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX — max 10MB</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analyze Action */}
        {step >= 3 && resumeId && (
          <div className="flex justify-center pt-2 animate-scale-in">
            <Button onClick={handleRunAnalysis} disabled={analyzeMutation.isPending} size="lg" className="gap-2 w-full max-w-sm">
              <Brain className="h-4 w-4" />
              Run Intelligence Analysis
            </Button>
          </div>
        )}

        {analyzeMutation.isPending && (
          <Card className="animate-fade-in mt-4">
            <CardContent className="p-4">
              <div className="space-y-2">
                {["Skill Intelligence", "Authenticity Engine", "Risk Prediction", "Negotiation Intel", "Market Intelligence", "Role Compatibility"].map((engine) => (
                  <div key={engine} className="flex items-center gap-2 p-2 rounded-md bg-secondary">
                    <Loader2 className="h-3 w-3 text-primary animate-spin" />
                    <span className="text-xs text-foreground flex-1">{engine}</span>
                    <span className="text-[10px] text-muted-foreground">Processing...</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showModal} onOpenChange={(open) => !analyzeMutation.isPending && setShowModal(open)}>
        <DialogContent 
          className="max-w-5xl max-h-[90vh] overflow-y-auto p-0 gap-0 bg-background/95 backdrop-blur-sm border-border shadow-2xl"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <div className="sticky top-0 z-10 bg-card border-b border-border px-6 py-5 shadow-sm flex items-start justify-between">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                <Brain className="h-6 w-6 text-primary" />
                Additional Candidate Context
              </DialogTitle>
              <DialogDescription className="text-sm mt-1.5 w-full text-muted-foreground">
                Some insights (like verified background checks, salary expectations, or market trends) cannot be automatically extracted from a resume. Adding this manual context helps the AI provide a much more accurate evaluation. You can skip this step if you just want a standard resume analysis.
              </DialogDescription>
            </DialogHeader>
            <button 
              onClick={() => setShowModal(false)}
              className="p-2 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 bg-secondary/5">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Recruiter Intelligence */}
              <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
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

              {/* Authenticity Engine */}
              <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="bg-warning/10 border-b border-warning/20 px-4 py-3 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-warning" />
                  <h3 className="text-sm font-semibold text-foreground">Authenticity Engine</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Truthfulness Bullets</Label>
                    <Textarea 
                      placeholder="e.g. Consistent career progression&#10;Verifiable GitHub contributions" 
                      className="h-20 text-sm resize-none bg-background"
                      value={modalState.truthfulness_bullets}
                      onChange={e => setModalState(p => ({ ...p, truthfulness_bullets: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Suspicious Flags</Label>
                    <Textarea 
                      placeholder="e.g. Unexplained 2-year gap&#10;Overlapping employment dates" 
                      className="h-20 text-sm resize-none bg-background"
                      value={modalState.suspicious_flags}
                      onChange={e => setModalState(p => ({ ...p, suspicious_flags: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              {/* Market Intelligence */}
              <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="bg-info/10 border-b border-info/20 px-4 py-3 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-info" />
                  <h3 className="text-sm font-semibold text-foreground">Market Intelligence</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1.5 bg-secondary/30 p-2.5 rounded-lg border border-border/50">
                      <Label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block text-center">Scarcity</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-8 text-sm text-center font-medium bg-background"
                        value={modalState.scarcity_score}
                        onChange={e => setModalState(p => ({ ...p, scarcity_score: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5 bg-secondary/30 p-2.5 rounded-lg border border-border/50">
                      <Label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block text-center">Difficulty</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-8 text-sm text-center font-medium bg-background"
                        value={modalState.replacement_difficulty_score}
                        onChange={e => setModalState(p => ({ ...p, replacement_difficulty_score: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5 bg-secondary/30 p-2.5 rounded-lg border border-border/50">
                      <Label className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground block text-center">Competition</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-8 text-sm text-center font-medium bg-background"
                        value={modalState.competition_score}
                        onChange={e => setModalState(p => ({ ...p, competition_score: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Demand Trend Label</Label>
                    <Select value={modalState.demand_trend_label} onValueChange={v => setModalState(p => ({ ...p, demand_trend_label: v }))}>
                      <SelectTrigger className="h-9 text-sm bg-background"><SelectValue placeholder="Select trend..." /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Very High">Very High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-1.5 pt-2">
                    <Label className="text-xs font-semibold text-foreground">Market Insights</Label>
                    <Textarea 
                      placeholder="e.g. High demand for AI engineers&#10;Salary expectations are rising rapidly" 
                      className="h-20 text-sm resize-none bg-background"
                      value={modalState.market_insights}
                      onChange={e => setModalState(p => ({ ...p, market_insights: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Risk Prediction */}
              <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="bg-destructive/10 border-b border-destructive/20 px-4 py-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <h3 className="text-sm font-semibold text-foreground">Risk Prediction</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Offer Drop Score</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-9 text-sm bg-background"
                        value={modalState.offer_drop_score}
                        onChange={e => setModalState(p => ({ ...p, offer_drop_score: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Offer Drop Label</Label>
                      <Select value={modalState.offer_drop_label} onValueChange={v => setModalState(p => ({ ...p, offer_drop_label: v }))}>
                        <SelectTrigger className="h-9 text-sm bg-background"><SelectValue placeholder="Select risk..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Critical">Critical</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Joining Score</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-9 text-sm bg-background"
                        value={modalState.joining_score}
                        onChange={e => setModalState(p => ({ ...p, joining_score: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Joining Label</Label>
                      <Select value={modalState.joining_label} onValueChange={v => setModalState(p => ({ ...p, joining_label: v }))}>
                        <SelectTrigger className="h-9 text-sm bg-background"><SelectValue placeholder="Select probability..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Low">Low</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="High">High</SelectItem>
                          <SelectItem value="Very High">Very High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Cultural Score</Label>
                      <Input 
                        type="number" min="0" max="100" placeholder="0-100" className="h-9 text-sm bg-background"
                        value={modalState.cultural_score}
                        onChange={e => setModalState(p => ({ ...p, cultural_score: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-foreground">Cultural Label</Label>
                      <Select value={modalState.cultural_label} onValueChange={v => setModalState(p => ({ ...p, cultural_label: v }))}>
                        <SelectTrigger className="h-9 text-sm bg-background"><SelectValue placeholder="Select fit..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Poor">Poor</SelectItem>
                          <SelectItem value="Fair">Fair</SelectItem>
                          <SelectItem value="Good">Good</SelectItem>
                          <SelectItem value="Excellent">Excellent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-2">
                    <Label className="text-xs font-semibold text-foreground">Risk Signals</Label>
                    <Textarea 
                      placeholder="e.g. Multiple offers in hand might lead to counter-offers&#10;Notice period buyout required" 
                      className="h-20 text-sm resize-none bg-background"
                      value={modalState.risk_signals}
                      onChange={e => setModalState(p => ({ ...p, risk_signals: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Skills Intelligence */}
              <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
                <div className="bg-success/10 border-b border-success/20 px-4 py-3 flex items-center gap-2">
                  <Brain className="h-4 w-4 text-success" />
                  <h3 className="text-sm font-semibold text-foreground">Skills Intelligence</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Hidden Strengths</Label>
                    <Textarea 
                      placeholder="e.g. Strong open-source contributions&#10;Deep understanding of vector databases" 
                      className="h-20 text-sm resize-none bg-background"
                      value={modalState.hidden_strengths}
                      onChange={e => setModalState(p => ({ ...p, hidden_strengths: e.target.value }))}
                    />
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
    </div>
  );
}
