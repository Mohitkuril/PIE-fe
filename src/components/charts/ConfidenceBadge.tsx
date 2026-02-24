import { Shield } from "lucide-react";

interface Props {
  confidence: number;
  label?: string;
  size?: "sm" | "md";
}

export default function ConfidenceBadge({ confidence, label = "Confidence", size = "sm" }: Props) {
  const getColor = () => {
    if (confidence >= 85) return "text-success bg-success/10 border-success/20";
    if (confidence >= 70) return "text-primary bg-primary/10 border-primary/20";
    if (confidence >= 50) return "text-warning bg-warning/10 border-warning/20";
    return "text-destructive bg-destructive/10 border-destructive/20";
  };

  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${getColor()} ${size === "md" ? "text-sm" : "text-xs"}`}>
      <Shield className={size === "md" ? "h-3.5 w-3.5" : "h-3 w-3"} />
      <span className="font-semibold">{confidence}%</span>
      <span className="opacity-70">{label}</span>
    </div>
  );
}
