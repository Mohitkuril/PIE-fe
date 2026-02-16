import { Building2, Search, Plus } from "lucide-react";

const companies = [
  { name: "TechCorp", admins: 3, plan: "Enterprise", cvAnalyses: 1240, active: true },
  { name: "InnovateLab", admins: 2, plan: "Professional", cvAnalyses: 560, active: true },
  { name: "DataFlow", admins: 1, plan: "Starter", cvAnalyses: 120, active: true },
  { name: "CloudNine", admins: 2, plan: "Professional", cvAnalyses: 890, active: true },
  { name: "StartupHub", admins: 1, plan: "Starter", cvAnalyses: 45, active: false },
];

export default function CompaniesPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Companies</h1>
          <p className="text-muted-foreground mt-1">Manage registered companies</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">
          <Plus className="h-4 w-4" /> Add Company
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search companies..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {companies.map((c) => (
          <div key={c.name} className="p-6 rounded-xl bg-card border border-border hover:border-primary/20 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{c.name}</h3>
                <span className={`text-xs font-medium ${c.active ? "text-success" : "text-destructive"}`}>
                  {c.active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="text-foreground font-medium">{c.plan}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Admins</span>
                <span className="text-foreground">{c.admins}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">CV Analyses</span>
                <span className="text-foreground">{c.cvAnalyses.toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
