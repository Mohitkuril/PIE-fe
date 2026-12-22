interface Props {
  value?: number | null;
  max?: number;
  label: string;
  size?: number;
  color?: string;
  showPercentage?: boolean;
}

export default function GaugeChart({ value, max = 100, label, size = 120, color, showPercentage = true }: Props) {
  const isAvailable = value !== undefined && value !== null;
  const numericValue = isAvailable ? Number(value) : 0;
  const percentage = Math.min((numericValue / max) * 100, 100);
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = isAvailable ? (circumference - (percentage / 100) * circumference) : circumference;

  const getColor = () => {
    if (!isAvailable) return "hsl(var(--muted-foreground))";
    if (color) return color;
    if (percentage >= 80) return "hsl(var(--success))";
    if (percentage >= 60) return "hsl(var(--info))";
    if (percentage >= 40) return "hsl(var(--warning))";
    return "hsl(var(--destructive))";
  };

  return (
    <div className="flex min-w-0 flex-col items-center gap-1.5">
      <svg className="h-auto max-w-full" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="8"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-300 motion-safe:ease-out"
        />
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="hsl(var(--foreground))"
          className="font-display font-semibold tabular-nums"
          fontSize={size * 0.2}
        >
          {isAvailable ? `${value}${showPercentage ? "%" : ""}` : "N/A"}
        </text>
      </svg>
      <span className="max-w-full text-center text-xs font-medium leading-tight wrap-anywhere text-muted-foreground">{label}</span>
    </div>
  );
}
