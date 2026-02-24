import { BarChart3, TrendingUp, Users, CreditCard } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";

const revenueData = [
  { month: "Sep", value: 18200 }, { month: "Oct", value: 19800 }, { month: "Nov", value: 21400 },
  { month: "Dec", value: 20100 }, { month: "Jan", value: 22800 }, { month: "Feb", value: 24500 },
];

const usersData = [
  { month: "Sep", value: 85 }, { month: "Oct", value: 98 }, { month: "Nov", value: 110 },
  { month: "Dec", value: 118 }, { month: "Jan", value: 130 }, { month: "Feb", value: 142 },
];

const analysesData = [
  { month: "Sep", value: 1820 }, { month: "Oct", value: 2100 }, { month: "Nov", value: 1950 },
  { month: "Dec", value: 2400 }, { month: "Jan", value: 2680 }, { month: "Feb", value: 2890 },
];

const performanceData = [
  { metric: "Uptime", value: 99.8 }, { metric: "Avg Response", value: 85 },
  { metric: "AI Accuracy", value: 92 }, { metric: "User Sat.", value: 88 },
];

const chartTheme = {
  grid: "hsl(225 12% 16%)",
  text: "hsl(220 10% 50%)",
  gold: "hsl(42 80% 56%)",
  info: "hsl(215 70% 55%)",
  success: "hsl(152 60% 42%)",
};

export default function AnalyticsPage() {
  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform usage and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Revenue */}
        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Monthly Revenue</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="month" tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: "hsl(225 18% 10%)", border: "1px solid hsl(225 12% 16%)", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke={chartTheme.gold} fill={chartTheme.gold} fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User Growth */}
        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">User Growth</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={usersData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="month" tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(225 18% 10%)", border: "1px solid hsl(225 12% 16%)", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke={chartTheme.info} fill={chartTheme.info} fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* CV Analyses */}
        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">CV Analyses Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analysesData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.grid} />
              <XAxis dataKey="month" tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: chartTheme.text, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(225 18% 10%)", border: "1px solid hsl(225 12% 16%)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" fill={chartTheme.gold} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance */}
        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Platform Performance</h3>
          </div>
          <div className="space-y-4 mt-2">
            {performanceData.map(p => (
              <div key={p.metric}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted-foreground">{p.metric}</span>
                  <span className="text-foreground font-medium">{p.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-700 ${p.value >= 90 ? "bg-success" : "bg-primary"}`} style={{ width: `${p.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
