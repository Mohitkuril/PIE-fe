import { BarChart3, TrendingUp, Users, CreditCard, Loader2 } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { superAdminApi } from "@/api/superAdmin";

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

export default function AnalyticsPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["super-admin-analytics"],
    queryFn: () => superAdminApi.getAnalytics(),
  });

  if (isLoading) {
    return (
      <div className="h-[80vh] w-full flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium animate-pulse">Loading analytics data...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="h-[80vh] w-full flex flex-col items-center justify-center gap-4">
        <div className="p-4 rounded-full bg-destructive/10 text-destructive">
          <TrendingUp className="h-8 w-8" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-bold">Failed to load analytics</h3>
          <p className="text-sm text-muted-foreground">{(error as any)?.message}</p>
        </div>
      </div>
    );
  }

  // Parse data from API response
  const apiData = data?.data || data || {};
  const currentRevenueData = apiData.monthly_revenue ? apiData.monthly_revenue.map((d: any) => ({ month: d.month, value: d.revenue })) : revenueData;
  const currentUsersData = apiData.user_growth ? apiData.user_growth.map((d: any) => ({ month: d.month, value: d.users })) : usersData;
  const currentAnalysesData = apiData.cv_analyses_trend ? apiData.cv_analyses_trend.map((d: any) => ({ month: d.month, value: d.analyses })) : analysesData;
  const currentPerformanceData = apiData.platform_performance ? apiData.platform_performance.map((d: any) => ({ metric: d.name, value: d.value, unit: d.unit })) : performanceData;
  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform usage and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <CreditCard className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Monthly Revenue</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={currentRevenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v}`} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">User Growth</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={currentUsersData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Area type="monotone" dataKey="value" stroke="hsl(var(--info))" fill="hsl(var(--info))" fillOpacity={0.1} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">CV Analyses Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={currentAnalysesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg bg-card border border-border p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Platform Performance</h3>
          </div>
          <div className="space-y-4 mt-2">
            {currentPerformanceData.map((p: any) => (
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
