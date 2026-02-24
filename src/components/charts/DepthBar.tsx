interface Props {
  label: string;
  value: number;
  maxValue?: number;
  level?: string;
  showLevel?: boolean;
}

export default function DepthBar({ label, value, maxValue = 100, level, showLevel = true }: Props) {
  const percentage = Math.min((value / maxValue) * 100, 100);

  const getColor = () => {
    if (percentage >= 80) return "bg-success";
    if (percentage >= 60) return "bg-primary";
    if (percentage >= 40) return "bg-warning";
    return "bg-destructive";
  };

  const getLevelColor = () => {
    switch (level) {
      case "Expert": return "text-success";
      case "Advanced": return "text-primary";
      case "Intermediate": return "text-warning";
      default: return "text-destructive";
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-sm text-foreground font-medium">{label}</span>
        <div className="flex items-center gap-2">
          {showLevel && level && (
            <span className={`text-xs font-semibold ${getLevelColor()}`}>{level}</span>
          )}
          <span className="text-xs text-muted-foreground font-mono">{value}%</span>
        </div>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getColor()}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
