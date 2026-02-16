import { BarChart3, TrendingUp, Users, CreditCard } from "lucide-react";

export default function AnalyticsPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-1">Platform usage and performance metrics</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart placeholders */}
        {[
          { title: "Monthly Revenue", icon: CreditCard },
          { title: "User Growth", icon: Users },
          { title: "CV Analyses Trend", icon: BarChart3 },
          { title: "Platform Performance", icon: TrendingUp },
        ].map((chart) => (
          <div key={chart.title} className="rounded-xl bg-card border border-border p-6">
            <div className="flex items-center gap-2 mb-6">
              <chart.icon className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">{chart.title}</h3>
            </div>
            <div className="h-48 flex items-center justify-center rounded-lg bg-secondary/50 border border-border">
              <p className="text-sm text-muted-foreground">Chart visualization coming soon</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
