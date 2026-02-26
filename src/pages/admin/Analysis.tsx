import { Upload, Brain, FileText, ArrowRight, CheckCircle, Loader2, X } from "lucide-react";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { mockCandidates } from "@/data/mockCandidateData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const jds = [
  { value: "sr-react", label: "Sr. React Developer", dept: "Engineering" },
  { value: "backend", label: "Backend Engineer", dept: "Engineering" },
  { value: "devops", label: "DevOps Lead", dept: "Infrastructure" },
  { value: "data-sci", label: "Data Scientist", dept: "Data" },
];

export default function AnalysisPage() {
  const [step, setStep] = useState(1);
  const [selectedJD, setSelectedJD] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleJDSelect = (value: string) => {
    const jd = jds.find(j => j.value === value);
    setSelectedJD(value);
    setStep(2);
    toast.success(`JD selected: ${jd?.label}`);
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
    setFile(f);
    setStep(3);
    toast.success(`CV uploaded: ${f.name}`);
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

  const selectedJDData = jds.find(j => j.value === selectedJD);

  return (
    <div className="p-4 lg:p-6 animate-fade-in max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-foreground">CV Analysis</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Upload JD and CV for deep hiring intelligence</p>
      </div>

      {/* Steps indicator */}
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
        {/* JD Selection - Dropdown */}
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
                <span className="text-sm text-foreground flex-1">{selectedJDData.label} — {selectedJDData.dept}</span>
                <button onClick={() => { setSelectedJD(""); setStep(1); setFile(null); }} className="text-xs text-muted-foreground hover:text-foreground">Change</button>
              </div>
            ) : (
              <div>
                <Label className="text-xs text-muted-foreground mb-1.5 block">Select a Job Description</Label>
                <Select onValueChange={handleJDSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a JD..." />
                  </SelectTrigger>
                  <SelectContent>
                    {jds.map(jd => (
                      <SelectItem key={jd.value} value={jd.value}>
                        {jd.label} — {jd.dept}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* CV Upload - Real file upload */}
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
            {file ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-success/10 border border-success/20">
                <CheckCircle className="h-3.5 w-3.5 text-success" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm text-foreground block truncate">{file.name}</span>
                  <span className="text-[10px] text-muted-foreground">{(file.size / 1024).toFixed(0)} KB</span>
                </div>
                <button onClick={() => { setFile(null); setStep(2); if (fileRef.current) fileRef.current.value = ""; }} className="text-xs text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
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

        {/* Analyze */}
        {step >= 3 && (
          <div className="flex justify-center pt-2 animate-scale-in">
            <Button onClick={handleAnalyze} disabled={analyzing} size="lg" className="gap-2">
              {analyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              {analyzing ? "Analyzing..." : "Run Intelligence Analysis"}
            </Button>
          </div>
        )}

        {analyzing && (
          <Card className="animate-fade-in">
            <CardContent className="p-4">
              <div className="space-y-2">
                {["Skill Intelligence", "Authenticity Engine", "Risk Prediction", "Negotiation Intel", "Market Intelligence", "Role Compatibility"].map((engine, i) => (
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
    </div>
  );
}
