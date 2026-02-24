import { useNavigate } from "react-router-dom";
import { Shield, Brain, Zap, BarChart3, Target, Lock, ArrowRight, CheckCircle } from "lucide-react";

const features = [
  { icon: Brain, title: "Skill Intelligence", desc: "Measure real expertise depth, not just keyword matches" },
  { icon: Shield, title: "Authenticity Engine", desc: "Detect resume padding, fake claims & inflated experience" },
  { icon: BarChart3, title: "Risk Prediction", desc: "Predict joining risk, attrition & cultural fit probability" },
  { icon: Target, title: "Negotiation Intel", desc: "Compensation alignment, offer acceptance & counter-offer risk" },
  { icon: Zap, title: "Market Intelligence", desc: "Talent scarcity, competition & demand trend analysis" },
  { icon: CheckCircle, title: "Hiring Decisions", desc: "Strong Hire / Hire / Risky Hire / Reject classification" },
];

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Subtle ambient */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-primary/4 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-gradient-gold flex items-center justify-center">
            <Brain className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-gradient-gold tracking-tight">PIE</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/admin/login")}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Admin Login
          </button>
          <button
            onClick={() => navigate("/super-admin/login")}
            className="text-sm px-4 py-2 rounded-lg bg-secondary border border-border text-foreground hover:bg-secondary/80 transition-all"
          >
            Super Admin
          </button>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="animate-fade-in max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/80 border border-border text-xs text-muted-foreground mb-6">
            <Lock className="h-3 w-3 text-primary" />
            AI-Powered Hiring Intelligence Platform
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.1] mb-5 tracking-tight">
            <span className="text-foreground">Plutus </span>
            <span className="text-gradient-gold">Intelligence</span>
            <br />
            <span className="text-foreground">Engine</span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            A scientific hiring brain for recruiters. Go beyond scoring — 
            get deep intelligence, decision support, and predictive insights.
          </p>

          {/* Login buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
            <button
              onClick={() => navigate("/admin/login")}
              className="group flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-gradient-gold text-primary-foreground 
                         font-semibold shadow-gold hover:opacity-90 transition-all"
            >
              <Brain className="h-4 w-4" />
              Get Started
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => navigate("/super-admin/login")}
              className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-card border border-border
                         text-foreground font-medium hover:border-primary/30 transition-all"
            >
              <Shield className="h-4 w-4 text-primary" />
              Platform Admin
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl w-full animate-slide-up mb-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-5 rounded-lg bg-card/60 border border-border hover:border-primary/20 
                         transition-all duration-200 text-left"
            >
              <f.icon className="h-5 w-5 text-primary mb-3" />
              <h3 className="font-semibold text-foreground text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-6 text-center text-xs text-muted-foreground">
        © 2026 Plutus Intelligence Engine
      </footer>
    </div>
  );
}
