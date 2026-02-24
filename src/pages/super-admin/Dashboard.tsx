import { Users, Building2, CreditCard, TrendingUp, ArrowUpRight } from "lucide-react";

const stats = [
  { title: "Total Admins", value: "142", change: "+12%", up: true, icon: Users },
  { title: "Active Companies", value: "38", change: "+8%", up: true, icon: Building2 },
  { title: "Revenue (MRR)", value: "$24.5K", change: "+18%", up: true, icon: CreditCard },
  { title: "CV Analyses", value: "12,840", change: "+24%", up: true, icon: TrendingUp },
];

const recentAdmins = [
  { name: "Rajesh Kumar", company: "TechCorp", plan: "Enterprise", status: "Active" },
  { name: "Sarah Chen", company: "InnovateLab", plan: "Professional", status: "Active" },
  { name: "Mike Johnson", company: "DataFlow", plan: "Starter", status: "Trial" },
  { name: "Priya Sharma", company: "CloudNine", plan: "Professional", status: "Active" },
  { name: "Alex Williams", company: "StartupHub", plan: "Starter", status: "Expired" },
];

export default function SuperAdminDashboard() {
  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Platform Overview</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Monitor and manage the PIE platform</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {stats.map((s) => (
          <div key={s.title} className="p-4 rounded-lg bg-card border border-border hover:border-primary/15 transition-all">
            <div className="flex items-center justify-between mb-3">
              <s.icon className="h-4 w-4 text-primary" />
              <span className="flex items-center gap-1 text-xs font-medium text-success">
                <ArrowUpRight className="h-3 w-3" />{s.change}
              </span>
            </div>
            <p className="text-xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.title}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-card border border-border">
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold text-foreground text-sm">Recent Admins</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Name</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Company</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Plan</th>
                <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAdmins.map((a, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3 text-sm font-medium text-foreground">{a.name}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.company}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.plan}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium
                      ${a.status === "Active" ? "bg-success/10 text-success" : a.status === "Trial" ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"}`}>
                      {a.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
