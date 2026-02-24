import { Upload, FileText, BarChart3, TrendingUp, ArrowUpRight, Brain, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockCandidates } from "@/data/mockCandidateData";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";

const stats = [
  { title: "JDs Uploaded", value: "24", change: "+3", up: true, icon: FileText },
  { title: "CVs Analyzed", value: "186", change: "+28", up: true, icon: Upload },
  { title: "Avg. Hiring Score", value: "72.4", change: "+2.1", up: true, icon: BarChart3 },
  { title: "Credits Remaining", value: "340", change: "-28", up: false, icon: TrendingUp },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Hiring Intelligence</h1>
        <p className="text-muted-foreground mt-1">AI-powered hiring decisions, not just scoring</p>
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
            <p className="text-sm text-muted-foreground">Upload a JD and CV to get deep hiring intelligence — not just scores</p>
          </div>
          <button
            onClick={() => navigate("/admin/analysis")}
            className="px-6 py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all"
          >
            Analyze Now
          </button>
        </div>
      </div>

      {/* Recent analyses */}
      <div className="rounded-xl bg-card border border-border">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Recent Analyses</h2>
          <button onClick={() => navigate("/admin/compare")} className="text-xs text-primary hover:underline flex items-center gap-1">
            Compare Candidates <ArrowRight className="h-3 w-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Job Description</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Decision</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Success %</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody>
              {mockCandidates.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => navigate(`/admin/report/${a.id}`)}
                  className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{a.candidate}</td>
                  <td className="px-6 py-4 text-sm text-muted-foreground">{a.jd}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-bold ${
                      a.overallScore >= 80 ? "text-success" : a.overallScore >= 65 ? "text-primary" : "text-destructive"
                    }`}>{a.overallScore}</span>
                  </td>
                  <td className="px-6 py-4">
                    <HiringClassificationBadge classification={a.hiringDecision.classification} />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-foreground">{a.hiringDecision.successProbability}%</td>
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
