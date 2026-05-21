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
  const circumference = 2 * Math.PI * radius * 0.75;
  const strokeDashoffset = isAvailable ? (circumference - (percentage / 100) * circumference) : circumference;

  const getColor = () => {
    if (!isAvailable) return "hsl(var(--muted-foreground))";
    if (color) return color;
    if (percentage >= 80) return "hsl(142 71% 45%)";
    if (percentage >= 60) return "hsl(222 47% 11%)";
    if (percentage >= 40) return "hsl(38 92% 50%)";
    return "hsl(0 84% 60%)";
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
          transform={`rotate(135 ${size / 2} ${size / 2})`}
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
          transform={`rotate(135 ${size / 2} ${size / 2})`}
          className="transition-all duration-1000 ease-out"
        />
        <text
          x={size / 2}
          y={size / 2 - 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={getColor()}
          fontSize={size * 0.22}
          fontWeight="bold"
        >
          {isAvailable ? `${value}${showPercentage ? "%" : ""}` : "N/A"}
        </text>
      </svg>
      <span className="text-xs text-muted-foreground text-center leading-tight">{label}</span>
    </div>
  );
}
