import { Search, Plus, MoreVertical } from "lucide-react";

const admins = [
  { name: "Rajesh Kumar", email: "rajesh@techcorp.com", company: "TechCorp", plan: "Enterprise", analyses: 245, status: "Active" },
  { name: "Sarah Chen", email: "sarah@innovatelab.com", company: "InnovateLab", plan: "Professional", analyses: 128, status: "Active" },
  { name: "Mike Johnson", email: "mike@dataflow.io", company: "DataFlow", plan: "Starter", analyses: 34, status: "Trial" },
  { name: "Priya Sharma", email: "priya@cloudnine.in", company: "CloudNine", plan: "Professional", analyses: 89, status: "Active" },
  { name: "Alex Williams", email: "alex@startuphub.co", company: "StartupHub", plan: "Starter", analyses: 12, status: "Expired" },
  { name: "Lisa Wang", email: "lisa@megacorp.com", company: "MegaCorp", plan: "Enterprise", analyses: 512, status: "Active" },
];

export default function AdminsPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Admins</h1>
          <p className="text-muted-foreground mt-1">Manage admin accounts</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">
          <Plus className="h-4 w-4" /> Add Admin
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search admins..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
          />
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Admin</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Company</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Plan</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Analyses</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {admins.map((a, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-foreground">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.email}</p>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{a.company}</td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{a.plan}</td>
                <td className="px-6 py-4 text-sm text-foreground font-medium">{a.analyses}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${a.status === "Active" ? "bg-success/10 text-success" :
                      a.status === "Trial" ? "bg-warning/10 text-warning" :
                      "bg-destructive/10 text-destructive"}`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button className="p-1 rounded hover:bg-secondary transition-colors">
                    <MoreVertical className="h-4 w-4 text-muted-foreground" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
