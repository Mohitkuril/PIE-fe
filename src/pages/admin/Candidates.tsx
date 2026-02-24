import { Users, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { mockCandidates } from "@/data/mockCandidateData";
import HiringClassificationBadge from "@/components/charts/HiringClassificationBadge";

export default function CandidatesPage() {
  const navigate = useNavigate();

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Candidates</h1>
        <p className="text-muted-foreground mt-1">All analyzed candidates with hiring intelligence</p>
      </div>

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search candidates..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
          />
        </div>
      </div>

      <div className="rounded-xl bg-card border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Candidate</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Decision</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Success %</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Authenticity</th>
            </tr>
          </thead>
          <tbody>
            {mockCandidates.map((c) => (
              <tr
                key={c.id}
                onClick={() => navigate(`/admin/report/${c.id}`)}
                className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{c.candidate}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{c.jd}</td>
                <td className="px-6 py-4">
                  <span className={`text-sm font-bold ${
                    c.overallScore >= 80 ? "text-success" : c.overallScore >= 65 ? "text-primary" : "text-destructive"
                  }`}>{c.overallScore}</span>
                </td>
                <td className="px-6 py-4">
                  <HiringClassificationBadge classification={c.hiringDecision.classification} />
                </td>
                <td className="px-6 py-4 text-sm font-medium text-foreground">{c.hiringDecision.successProbability}%</td>
                <td className="px-6 py-4">
                  <span className={`text-sm font-bold ${
                    c.authenticity.truthfulness >= 80 ? "text-success" : c.authenticity.truthfulness >= 60 ? "text-warning" : "text-destructive"
                  }`}>{c.authenticity.truthfulness}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
