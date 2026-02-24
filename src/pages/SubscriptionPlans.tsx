import { Check, Zap, Crown, Building2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

const plans = [
  {
    name: "Starter",
    price: "$49",
    period: "/month",
    desc: "For small teams getting started",
    icon: Zap,
    features: [
      "50 CV analyses/month",
      "5 active JDs",
      "Basic hiring score",
      "PDF report export",
      "Email support",
    ],
    popular: false,
  },
  {
    name: "Professional",
    price: "$149",
    period: "/month",
    desc: "For growing recruitment teams",
    icon: Crown,
    features: [
      "500 CV analyses/month",
      "Unlimited active JDs",
      "All 6 intelligence engines",
      "Detailed analytics dashboard",
      "Authenticity & risk scoring",
      "Salary alignment reports",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    price: "$499",
    period: "/month",
    desc: "For large-scale hiring operations",
    icon: Building2,
    features: [
      "Unlimited CV analyses",
      "Unlimited JDs",
      "All Professional features",
      "API access & integrations",
      "Custom scoring models",
      "Dedicated account manager",
      "SLA & uptime guarantee",
      "SSO & role management",
    ],
    popular: false,
  },
];

export default function SubscriptionPlans() {
  const [selected, setSelected] = useState("Professional");

  const handleSelect = (name: string) => {
    setSelected(name);
    toast.success(`${name} plan selected`);
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-foreground">Subscription Plans</h1>
        <p className="text-sm text-muted-foreground mt-1">Choose the right plan for your hiring needs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-xl p-5 border transition-all cursor-pointer
              ${plan.name === selected
                ? "bg-card border-primary/30 glow-gold"
                : "bg-card border-border hover:border-primary/15"
              }`}
            onClick={() => handleSelect(plan.name)}
          >
            {plan.popular && (
              <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gradient-gold text-primary-foreground text-[10px] font-bold">
                Most Popular
              </div>
            )}

            <div className="flex items-center gap-2 mb-3 mt-1">
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${
                plan.name === selected ? "bg-gradient-gold" : "bg-secondary"
              }`}>
                <plan.icon className={`h-4 w-4 ${plan.name === selected ? "text-primary-foreground" : "text-primary"}`} />
              </div>
              <h3 className="text-sm font-bold text-foreground">{plan.name}</h3>
            </div>

            <div className="mb-1.5">
              <span className="text-2xl font-bold text-foreground">{plan.price}</span>
              <span className="text-muted-foreground text-xs">{plan.period}</span>
            </div>
            <p className="text-xs text-muted-foreground mb-4">{plan.desc}</p>

            <ul className="space-y-2 mb-4">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-xs">
                  <Check className="h-3.5 w-3.5 text-success mt-0.5 shrink-0" />
                  <span className="text-foreground">{f}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={(e) => { e.stopPropagation(); handleSelect(plan.name); }}
              className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all
                ${plan.name === selected
                  ? "bg-gradient-gold text-primary-foreground hover:opacity-90"
                  : "bg-secondary text-foreground hover:bg-secondary/80 border border-border"
                }`}
            >
              {plan.name === selected ? "Current Plan" : "Choose Plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
