interface Props {
  label: string;
  value: number;
  inverted?: boolean; // if true, lower = better
}

export default function RiskMeter({ label, value, inverted = false }: Props) {
  const displayValue = inverted ? 100 - value : value;
  
  const getColor = () => {
    const v = inverted ? value : 100 - value;
    if (v >= 70) return { bg: "bg-success/20", text: "text-success", bar: "bg-success" };
    if (v >= 40) return { bg: "bg-warning/20", text: "text-warning", bar: "bg-warning" };
    return { bg: "bg-destructive/20", text: "text-destructive", bar: "bg-destructive" };
  };

  const c = getColor();
  const riskLabel = value <= 25 ? "Low" : value <= 50 ? "Moderate" : value <= 75 ? "High" : "Critical";

  return (
    <div className={`rounded-lg p-3 ${c.bg} border border-border`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-foreground font-medium">{label}</span>
        <span className={`text-xs font-bold ${c.text}`}>{value}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-secondary/50 overflow-hidden">
        <div className={`h-full rounded-full ${c.bar} transition-all duration-700`} style={{ width: `${value}%` }} />
      </div>
      <span className={`text-[10px] ${c.text} mt-1 block`}>{riskLabel} Risk</span>
    </div>
  );
}
