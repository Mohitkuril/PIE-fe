import { ResponsiveContainer, RadarChart as RechartsRadar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from "recharts";

interface RadarDataPoint {
  subject: string;
  [key: string]: string | number;
}

interface RadarSeries {
  dataKey: string;
  name: string;
  color: string;
  fillOpacity?: number;
}

interface Props {
  data: RadarDataPoint[];
  series: RadarSeries[];
  height?: number;
}

export default function RadarChartComponent({ data, series, height = 300 }: Props) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsRadar data={data} cx="50%" cy="50%" outerRadius="75%">
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
        />
        <PolarRadiusAxis
          angle={90}
          domain={[0, 100]}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
          axisLine={false}
        />
        {series.map((s) => {
          const radarColor = (s.color === "hsl(222 47% 11%)" || !s.color) ? "hsl(var(--primary))" : s.color;
          return (
            <Radar
              key={s.dataKey}
              name={s.name}
              dataKey={s.dataKey}
              stroke={radarColor}
              fill={radarColor}
              fillOpacity={s.fillOpacity ?? 0.25}
            />
          );
        })}
        {series.length > 1 && (
          <Legend wrapperStyle={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }} />
        )}
      </RechartsRadar>
    </ResponsiveContainer>
  );
}
