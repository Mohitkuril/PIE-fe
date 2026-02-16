import { BarChart3, Download, Eye } from "lucide-react";

const reports = [
  { candidate: "Ankit Verma", jd: "Sr. React Developer", score: 85, date: "Feb 15, 2026", engines: { skill: 88, auth: 82, risk: 90, salary: 78, compat: 85 } },
  { candidate: "Lisa Chen", jd: "Backend Engineer", score: 72, date: "Feb 14, 2026", engines: { skill: 75, auth: 70, risk: 65, salary: 80, compat: 68 } },
  { candidate: "James Wilson", jd: "DevOps Lead", score: 91, date: "Feb 14, 2026", engines: { skill: 92, auth: 95, risk: 88, salary: 85, compat: 90 } },
  { candidate: "Priya Nair", jd: "Sr. React Developer", score: 58, date: "Feb 13, 2026", engines: { skill: 55, auth: 48, risk: 70, salary: 60, compat: 52 } },
];

export default function ReportsPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Reports</h1>
        <p className="text-muted-foreground mt-1">Detailed hiring intelligence reports</p>
      </div>

      <div className="space-y-4">
        {reports.map((r, i) => (
          <div key={i} className="rounded-xl bg-card border border-border p-6 hover:border-primary/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">{r.candidate}</h3>
                <p className="text-sm text-muted-foreground">{r.jd} · {r.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className={`text-2xl font-bold ${
                  r.score >= 80 ? "text-success" : r.score >= 65 ? "text-primary" : "text-destructive"
                }`}>
                  {r.score}
                </div>
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors">
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  </button>
                  <button className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors">
                    <Download className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>

            {/* Engine scores */}
            <div className="grid grid-cols-5 gap-3">
              {[
                { label: "Skill Match", val: r.engines.skill },
                { label: "Authenticity", val: r.engines.auth },
                { label: "Stability", val: r.engines.risk },
                { label: "Salary Fit", val: r.engines.salary },
                { label: "Compatibility", val: r.engines.compat },
              ].map((e) => (
                <div key={e.label} className="text-center">
                  <div className="h-2 rounded-full bg-secondary overflow-hidden mb-1">
                    <div
                      className={`h-full rounded-full transition-all ${
                        e.val >= 80 ? "bg-success" : e.val >= 60 ? "bg-primary" : "bg-destructive"
                      }`}
                      style={{ width: `${e.val}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">{e.label}</p>
                  <p className="text-xs font-medium text-foreground">{e.val}%</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
