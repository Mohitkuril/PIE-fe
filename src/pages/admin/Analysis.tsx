import { Upload, Brain, FileText, ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { mockCandidates } from "@/data/mockCandidateData";

const jds = [
  "Sr. React Developer - Engineering",
  "Backend Engineer - Engineering",
  "DevOps Lead - Infrastructure",
  "Data Scientist - Data",
];

export default function AnalysisPage() {
  const [step, setStep] = useState(1);
  const [selectedJD, setSelectedJD] = useState("");
  const [fileName, setFileName] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const navigate = useNavigate();

  const handleJDSelect = (jd: string) => {
    setSelectedJD(jd);
    setStep(2);
    toast.success(`JD selected: ${jd}`);
  };

  const handleUpload = () => {
    if (step < 2) return;
    setFileName("candidate_resume.pdf");
    setStep(3);
    toast.success("CV uploaded successfully");
  };

  const handleAnalyze = () => {
    setAnalyzing(true);
    toast.info("Running 6 intelligence engines...");
    
    setTimeout(() => {
      setAnalyzing(false);
      const candidate = mockCandidates[0];
      toast.success(`Analysis complete! Score: ${candidate.overallScore}`);
      navigate(`/admin/report/${candidate.id}`);
    }, 2500);
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">CV Analysis</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Upload JD and CV for deep hiring intelligence</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-3 mb-6">
        {["Select JD", "Upload CV", "Analyze"].map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold transition-all
              ${i + 1 < step ? "bg-success text-success-foreground" :
                i + 1 === step ? "bg-gradient-gold text-primary-foreground" :
                "bg-secondary text-muted-foreground"}`}>
              {i + 1 < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-xs font-medium ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
            {i < 2 && <ArrowRight className="h-3 w-3 text-muted-foreground mx-1" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* JD Selection */}
        <div className={`p-5 rounded-lg bg-card border transition-all ${step === 1 ? "border-primary/25 glow-gold" : "border-border"}`}>
          <div className="flex items-center gap-2 mb-3">
            <FileText className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Job Description</h3>
          </div>
          {selectedJD ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success/10 border border-success/20">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm text-foreground">{selectedJD}</span>
              <button onClick={() => { setSelectedJD(""); setStep(1); setFileName(""); }} className="ml-auto text-xs text-muted-foreground hover:text-foreground">Change</button>
            </div>
          ) : (
            <div className="space-y-2">
              {jds.map(jd => (
                <button
                  key={jd}
                  onClick={() => handleJDSelect(jd)}
                  className="w-full text-left px-3 py-2.5 rounded-lg bg-secondary border border-border text-sm text-foreground hover:border-primary/20 transition-all"
                >
                  {jd}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* CV Upload */}
        <div className={`p-5 rounded-lg bg-card border transition-all ${step === 2 ? "border-primary/25 glow-gold" : "border-border"} ${step < 2 ? "opacity-50 pointer-events-none" : ""}`}>
          <div className="flex items-center gap-2 mb-3">
            <Upload className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Candidate CV</h3>
          </div>
          {fileName ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-success/10 border border-success/20">
              <CheckCircle className="h-4 w-4 text-success" />
              <span className="text-sm text-foreground">{fileName}</span>
              <button onClick={() => { setFileName(""); setStep(2); }} className="ml-auto text-xs text-muted-foreground hover:text-foreground">Remove</button>
            </div>
          ) : (
            <div
              onClick={handleUpload}
              className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/25 transition-all"
            >
              <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX (max 10MB)</p>
            </div>
          )}
        </div>
      </div>

      {/* Analyze button */}
      {step >= 3 && (
        <div className="mt-6 flex justify-center animate-scale-in">
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="flex items-center gap-2 px-8 py-3.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold shadow-gold hover:opacity-90 transition-all disabled:opacity-70"
          >
            {analyzing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Brain className="h-5 w-5" />}
            {analyzing ? "Analyzing with 6 engines..." : "Run Intelligence Analysis"}
          </button>
        </div>
      )}

      {analyzing && (
        <div className="mt-6 max-w-md mx-auto animate-fade-in">
          <div className="space-y-2">
            {["Skill Intelligence", "Authenticity Engine", "Risk Prediction", "Negotiation Intel", "Market Intelligence", "Role Compatibility"].map((engine, i) => (
              <div key={engine} className="flex items-center gap-3 p-2 rounded-lg bg-card border border-border" style={{ animationDelay: `${i * 300}ms` }}>
                <Loader2 className="h-3.5 w-3.5 text-primary animate-spin" />
                <span className="text-xs text-foreground">{engine}</span>
                <span className="ml-auto text-xs text-muted-foreground">Processing...</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
