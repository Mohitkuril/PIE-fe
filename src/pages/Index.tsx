import { useNavigate } from "react-router-dom";
import { Shield, Brain, Zap, BarChart3, Target, Lock } from "lucide-react";

const features = [
  { icon: Brain, title: "Skill Intelligence", desc: "Deep skill analysis beyond keyword matching" },
  { icon: Target, title: "Authenticity Detection", desc: "Flags resume padding and buzzword stuffing" },
  { icon: BarChart3, title: "Risk Prediction", desc: "Job stability and hiring risk scoring" },
  { icon: Zap, title: "Instant Reports", desc: "Comprehensive hiring intelligence in seconds" },
];

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Ambient glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-primary/5 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-gold flex items-center justify-center">
            <Brain className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold text-gradient-gold">PIE</span>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center -mt-16">
        <div className="animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border text-sm text-muted-foreground mb-8">
            <Lock className="h-3.5 w-3.5 text-primary" />
            AI-Powered Hiring Intelligence
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6 max-w-4xl">
            <span className="text-foreground">Plutus</span>{" "}
            <span className="text-gradient-gold">Intelligence</span>
            <br />
            <span className="text-foreground">Engine</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
            Scientifically evaluate candidates using predictive scoring models.
            Analyze skill depth, detect authenticity, and predict hiring outcomes.
          </p>

          {/* Login buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <button
              onClick={() => navigate("/super-admin/login")}
              className="group flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-gold text-primary-foreground 
                         font-semibold text-lg shadow-gold hover:opacity-90 transition-all hover:scale-[1.02]"
            >
              <Shield className="h-5 w-5" />
              Super Admin Login
            </button>
            <button
              onClick={() => navigate("/admin/login")}
              className="group flex items-center gap-3 px-8 py-4 rounded-xl bg-card border border-border
                         text-foreground font-semibold text-lg hover:border-primary/40 transition-all hover:scale-[1.02]"
            >
              <Brain className="h-5 w-5 text-primary" />
              Admin Login
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl w-full animate-slide-up">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-6 rounded-xl bg-card border border-border hover:border-primary/30 
                         transition-all duration-300 text-left hover:shadow-gold"
            >
              <f.icon className="h-8 w-8 text-primary mb-4 group-hover:scale-110 transition-transform" />
              <h3 className="font-semibold text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-sm text-muted-foreground">
        © 2026 Plutus Intelligence Engine. All rights reserved.
      </footer>
    </div>
  );
}
