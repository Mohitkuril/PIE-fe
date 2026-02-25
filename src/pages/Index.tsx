import { useNavigate } from "react-router-dom";
import { Shield, Brain, Zap, BarChart3, Target, Lock, ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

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
      <header className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
            <Brain className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground tracking-tight">PIE</span>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/admin/login")}>
            Admin Login
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/super-admin/login")}>
            Super Admin
          </Button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="animate-fade-in max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border text-xs text-muted-foreground mb-6">
            <Lock className="h-3 w-3 text-primary" />
            AI-Powered Hiring Intelligence Platform
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.1] mb-5 tracking-tight text-foreground">
            Plutus Intelligence
            <br />
            Engine
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
            A scientific hiring brain for recruiters. Go beyond scoring —
            get deep intelligence, decision support, and predictive insights.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
            <Button size="lg" onClick={() => navigate("/admin/login")} className="gap-2">
              <Brain className="h-4 w-4" />
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate("/super-admin/login")} className="gap-2">
              <Shield className="h-4 w-4" />
              Platform Admin
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-4xl w-full animate-slide-up mb-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="group p-5 rounded-lg bg-card border border-border hover:border-primary/40 hover:shadow-sm transition-all duration-200 text-left"
            >
              <f.icon className="h-5 w-5 text-primary mb-3" />
              <h3 className="font-semibold text-foreground text-sm mb-1">{f.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center text-xs text-muted-foreground border-t border-border">
        © 2026 Plutus Intelligence Engine
      </footer>
    </div>
  );
}
