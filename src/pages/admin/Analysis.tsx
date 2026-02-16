import { Upload, Brain, FileText, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function AnalysisPage() {
  const [step, setStep] = useState(1);

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">CV Analysis</h1>
        <p className="text-muted-foreground mt-1">Upload JD and CV for AI-powered analysis</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-4 mb-8">
        {["Select JD", "Upload CV", "Analyze"].map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
              ${i + 1 <= step ? "bg-gradient-gold text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
              {i + 1}
            </div>
            <span className={`text-sm font-medium ${i + 1 <= step ? "text-foreground" : "text-muted-foreground"}`}>{s}</span>
            {i < 2 && <ArrowRight className="h-4 w-4 text-muted-foreground mx-2" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* JD Selection */}
        <div className={`p-6 rounded-xl bg-card border transition-all ${step === 1 ? "border-primary/30 glow-gold" : "border-border"}`}>
          <div className="flex items-center gap-2 mb-4">
            <FileText className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Job Description</h3>
          </div>
          <select
            onChange={() => setStep(2)}
            className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm"
          >
            <option value="">Select a JD...</option>
            <option>Sr. React Developer - Engineering</option>
            <option>Backend Engineer - Engineering</option>
            <option>DevOps Lead - Infrastructure</option>
            <option>Data Scientist - Data</option>
          </select>
        </div>

        {/* CV Upload */}
        <div className={`p-6 rounded-xl bg-card border transition-all ${step === 2 ? "border-primary/30 glow-gold" : "border-border"}`}>
          <div className="flex items-center gap-2 mb-4">
            <Upload className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Candidate CV</h3>
          </div>
          <div
            onClick={() => step >= 2 && setStep(3)}
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/30 transition-all"
          >
            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
            <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX (max 10MB)</p>
          </div>
        </div>
      </div>

      {/* Analyze button */}
      {step >= 3 && (
        <div className="mt-8 flex justify-center animate-scale-in">
          <button className="flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-gold text-primary-foreground font-semibold text-lg shadow-gold hover:opacity-90 transition-all animate-pulse-gold">
            <Brain className="h-6 w-6" />
            Run Analysis
          </button>
        </div>
      )}
    </div>
  );
}
