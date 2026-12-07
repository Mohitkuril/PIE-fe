import { CheckCircle, AlertTriangle, XCircle, Zap } from "lucide-react";

interface Props {
  classification?: "Strong Hire" | "Hire" | "Risky Hire" | "Reject" | "N/A" | string | null;
  size?: "sm" | "lg";
}

export default function HiringClassificationBadge({ classification, size = "sm" }: Props) {
  const config = {
    "Strong Hire": {
      icon: Zap,
      bg: "bg-success/15 border-success/30",
      text: "text-success",
    },
    "Hire": {
      icon: CheckCircle,
      bg: "bg-primary/15 border-primary/30",
      text: "text-primary",
    },
    "Risky Hire": {
      icon: AlertTriangle,
      bg: "bg-warning/15 border-warning/30",
      text: "text-warning",
    },
    "Reject": {
      icon: XCircle,
      bg: "bg-destructive/15 border-destructive/30",
      text: "text-destructive-text",
    },
    "N/A": {
      icon: AlertTriangle,
      bg: "bg-secondary/15 border-secondary/30",
      text: "text-muted-foreground",
    },
  };

  let normalized: "Strong Hire" | "Hire" | "Risky Hire" | "Reject" | "N/A" = "N/A";
  if (classification) {
    const classificationStr = String(classification);
    if (config[classificationStr as keyof typeof config]) {
      normalized = classificationStr as keyof typeof config;
    } else {
      const lower = classificationStr.toLowerCase();
      if (lower.includes("strong")) {
        normalized = "Strong Hire";
      } else if (lower.includes("borderline") || lower.includes("consider") || lower.includes("risky")) {
        normalized = "Risky Hire";
      } else if (lower.includes("reject") || lower.includes("no")) {
        normalized = "Reject";
      } else if (lower.includes("n/a") || lower.includes("none") || lower.includes("not")) {
        normalized = "N/A";
      } else {
        normalized = "Hire";
      }
    }
  }

  const c = config[normalized];
  const Icon = c.icon;

  if (size === "lg") {
    return (
      <div className={`inline-flex items-center gap-3 rounded-xl border-2 px-6 py-3 ${c.bg}`}>
        <Icon className={`h-6 w-6 ${c.text}`} />
        <span className={`text-xl font-bold ${c.text}`}>{classification || "N/A"}</span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 ${c.bg}`}>
      <Icon className={`h-3.5 w-3.5 ${c.text}`} />
      <span className={`text-xs font-bold ${c.text}`}>{classification || "N/A"}</span>
    </div>
  );
}
