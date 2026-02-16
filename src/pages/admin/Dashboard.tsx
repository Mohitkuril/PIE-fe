import { Upload, FileText, BarChart3, TrendingUp, ArrowUpRight, Brain } from "lucide-react";

const stats = [
  { title: "JDs Uploaded", value: "24", change: "+3", up: true, icon: FileText },
  { title: "CVs Analyzed", value: "186", change: "+28", up: true, icon: Upload },
  { title: "Avg. Hiring Score", value: "72.4", change: "+2.1", up: true, icon: BarChart3 },
  { title: "Credits Remaining", value: "340", change: "-28", up: false, icon: TrendingUp },
];

const recentAnalyses = [
  { candidate: "Ankit Verma", jd: "Sr. React Developer", score: 85, risk: "Low", date: "2 hours ago" },
  { candidate: "Lisa Chen", jd: "Backend Engineer", score: 72, risk: "Medium", date: "4 hours ago" },
  { candidate: "James Wilson", jd: "DevOps Lead", score: 91, risk: "Low", date: "Yesterday" },
  { candidate: "Priya Nair", jd: "Sr. React Developer", score: 58, risk: "High", date: "Yesterday" },
  { candidate: "Tom Baker", jd: "Data Scientist", score: 78, risk: "Low", date: "2 days ago" },
];

export default function AdminDashboard() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Hiring Intelligence</h1>
        <p className="text-muted-foreground mt-1">Analyze candidates with AI-powered scoring</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.title} className="p-6 rounded-xl bg-card border border-border hover:border-primary/20 transition-all">
            <div className="flex items-center justify-between mb-4">
              <s.icon className="h-5 w-5 text-primary" />
              <span className={`flex items-center gap-1 text-xs font-medium ${s.up ? "text-success" : "text-muted-foreground"}`}>
                {s.up && <ArrowUpRight className="h-3 w-3" />}
                {s.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{s.title}</p>
          </div>
        ))}
      </div>

      {/* Quick action */}
      <div className="mb-8 p-6 rounded-xl bg-gradient-card border border-primary/20 glow-gold">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-gold flex items-center justify-center">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground">Start New Analysis</h3>
            <p className="text-sm text-muted-foreground">Upload a JD and CV to get instant hiring intelligence</p>
          </div>
          <button className="px-6 py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">
            Analyze Now
          </button>
        </div>
      </div>

      {/* Recent analyses */}
      <div className="rounded-xl bg-card border border-border">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Recent Analyses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Job Description</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Risk</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody>
              {recentAnalyses.map((a, i) => (
                <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{a.candidate}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{a.jd}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-bold ${
                      a.score >= 80 ? "text-success" : a.score >= 65 ? "text-primary" : "text-destructive"
                    }`}>{a.score}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                      ${a.risk === "Low" ? "bg-success/10 text-success" :
                        a.risk === "Medium" ? "bg-warning/10 text-warning" :
                        "bg-destructive/10 text-destructive"}`}>
                      {a.risk}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{a.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
