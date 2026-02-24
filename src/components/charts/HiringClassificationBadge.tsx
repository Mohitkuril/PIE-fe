import { CheckCircle, AlertTriangle, XCircle, Zap } from "lucide-react";

interface Props {
  classification: "Strong Hire" | "Hire" | "Risky Hire" | "Reject";
  size?: "sm" | "lg";
}

export default function HiringClassificationBadge({ classification, size = "sm" }: Props) {
  const config = {
    "Strong Hire": {
      icon: Zap,
      bg: "bg-success/15 border-success/30",
      text: "text-success",
      glow: "shadow-[0_0_20px_hsl(142_70%_45%/0.15)]",
    },
    "Hire": {
      icon: CheckCircle,
      bg: "bg-primary/15 border-primary/30",
      text: "text-primary",
      glow: "shadow-[0_0_20px_hsl(40_85%_55%/0.15)]",
    },
    "Risky Hire": {
      icon: AlertTriangle,
      bg: "bg-warning/15 border-warning/30",
      text: "text-warning",
      glow: "shadow-[0_0_20px_hsl(38_92%_50%/0.15)]",
    },
    "Reject": {
      icon: XCircle,
      bg: "bg-destructive/15 border-destructive/30",
      text: "text-destructive",
      glow: "shadow-[0_0_20px_hsl(0_72%_51%/0.15)]",
    },
  };

  const c = config[classification];
  const Icon = c.icon;

  if (size === "lg") {
    return (
      <div className={`inline-flex items-center gap-3 rounded-xl border-2 px-6 py-3 ${c.bg} ${c.glow}`}>
        <Icon className={`h-6 w-6 ${c.text}`} />
        <span className={`text-xl font-bold ${c.text}`}>{classification}</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${c.bg}`}>
      <Icon className={`h-3.5 w-3.5 ${c.text}`} />
      <span className={`text-xs font-bold ${c.text}`}>{classification}</span>
    </div>
  );
}
