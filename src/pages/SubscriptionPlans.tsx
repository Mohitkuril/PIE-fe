import { Check, Zap, Crown, Building2 } from "lucide-react";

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
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-foreground">Subscription Plans</h1>
        <p className="text-muted-foreground mt-2">Choose the right plan for your hiring needs</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-2xl p-6 border transition-all
              ${plan.popular
                ? "bg-card border-primary/40 glow-gold scale-[1.02]"
                : "bg-card border-border hover:border-primary/20"
              }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-gold text-primary-foreground text-xs font-bold">
                Most Popular
              </div>
            )}

            <div className="flex items-center gap-3 mb-4 mt-2">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                plan.popular ? "bg-gradient-gold" : "bg-secondary"
              }`}>
                <plan.icon className={`h-5 w-5 ${plan.popular ? "text-primary-foreground" : "text-primary"}`} />
              </div>
              <h3 className="text-lg font-bold text-foreground">{plan.name}</h3>
            </div>

            <div className="mb-2">
              <span className="text-3xl font-bold text-foreground">{plan.price}</span>
              <span className="text-muted-foreground">{plan.period}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-6">{plan.desc}</p>

            <ul className="space-y-3 mb-6">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-success mt-0.5 shrink-0" />
                  <span className="text-foreground">{f}</span>
                </li>
              ))}
            </ul>

            <button className={`w-full py-3 rounded-lg font-semibold text-sm transition-all
              ${plan.popular
                ? "bg-gradient-gold text-primary-foreground hover:opacity-90"
                : "bg-secondary text-foreground hover:bg-secondary/80 border border-border"
              }`}>
              {plan.popular ? "Get Started" : "Choose Plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
