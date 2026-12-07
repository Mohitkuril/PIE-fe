import { Shield } from "lucide-react";

interface Props {
  confidence?: number | null;
  label?: string;
  size?: "sm" | "md";
}

export default function ConfidenceBadge({ confidence, label = "Confidence", size = "sm" }: Props) {
  const isAvailable = confidence !== undefined && confidence !== null;
  const numValue = isAvailable ? Number(confidence) : 0;

  const getColor = () => {
    if (!isAvailable) return "text-muted-foreground bg-secondary/10 border-secondary/20";
    if (numValue >= 85) return "text-success bg-success/10 border-success/20";
    if (numValue >= 70) return "text-primary bg-primary/10 border-primary/20";
    if (numValue >= 50) return "text-warning bg-warning/10 border-warning/20";
    return "text-destructive-text bg-destructive/10 border-destructive/20";
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${getColor()} ${size === "md" ? "text-sm" : "text-xs"}`}>
      <Shield className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      <span className="font-semibold">{isAvailable ? `${numValue}%` : "N/A"}</span>
      <span className="opacity-70">{label}</span>
    </div>
  );
}
