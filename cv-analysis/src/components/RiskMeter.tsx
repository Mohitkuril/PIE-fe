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
    <div className={`rounded-lg p-3 ${c.bg} border border-border`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-foreground font-medium">{label}</span>
        <span className={`text-xs font-bold ${c.text}`}>{isAvailable ? `${numValue}%` : "N/A"}</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary/50 overflow-hidden">
        <div className={`h-full rounded-full ${c.bar} transition-all duration-700`} style={{ width: `${isAvailable ? numValue : 0}%` }} />
      </div>
      <span className={`text-[10px] ${c.text} mt-1 block`}>{isAvailable ? `${riskLabel} Risk` : "Not Evaluated"}</span>
    </div>
  );
}
