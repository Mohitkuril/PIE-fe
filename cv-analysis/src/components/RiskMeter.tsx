interface Props {
  label: string;
  value?: number | null;
  inverted?: boolean; // if true, lower = better
}

export default function RiskMeter({ label, value, inverted = false }: Props) {
  const isAvailable = value !== undefined && value !== null;
  const numValue = isAvailable ? Number(value) : 0;
  
  const getColor = () => {
    if (!isAvailable) return { bg: "bg-secondary/20", text: "text-muted-foreground", bar: "bg-muted-foreground/30" };
    const v = inverted ? numValue : 100 - numValue;
    if (v >= 70) return { bg: "bg-success/20", text: "text-success", bar: "bg-success" };
    if (v >= 40) return { bg: "bg-warning/20", text: "text-warning", bar: "bg-warning" };
    return { bg: "bg-destructive/20", text: "text-destructive-text", bar: "bg-destructive" };
  };

  const c = getColor();
  const riskLabel = !isAvailable ? "N/A" : numValue <= 25 ? "Low" : numValue <= 50 ? "Moderate" : numValue <= 75 ? "High" : "Critical";

  return (
    <div className={`flex min-w-0 flex-col rounded-lg border border-border p-3 ${c.bg}`}>
      <div className="mb-auto flex flex-wrap items-center justify-between gap-1 pb-2">
        <span className="text-xs text-foreground font-medium">{label}</span>
        <span className={`text-sm font-semibold tabular-nums ${c.text}`}>{isAvailable ? `${numValue}%` : "N/A"}</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary/50 overflow-hidden">
        <div className={`h-full origin-left rounded-full ${c.bar} motion-safe:transition-transform motion-safe:duration-300`} style={{ transform: `scaleX(${isAvailable ? Math.max(0, Math.min(1, numValue / 100)) : 0})` }} />
      </div>
      <span className={`mt-2 block text-xs ${c.text}`}>{isAvailable ? `${riskLabel} Risk` : "Not Evaluated"}</span>
    </div>
  );
}
