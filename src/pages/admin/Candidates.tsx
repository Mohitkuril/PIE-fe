import { Users, Search } from "lucide-react";

const candidates = [
  { name: "Ankit Verma", email: "ankit@gmail.com", role: "Sr. React Developer", score: 85, analyses: 2 },
  { name: "Lisa Chen", email: "lisa@gmail.com", role: "Backend Engineer", score: 72, analyses: 1 },
  { name: "James Wilson", email: "james@outlook.com", role: "DevOps Lead", score: 91, analyses: 3 },
  { name: "Priya Nair", email: "priya@yahoo.com", role: "Sr. React Developer", score: 58, analyses: 1 },
  { name: "Tom Baker", email: "tom@gmail.com", role: "Data Scientist", score: 78, analyses: 2 },
];

export default function CandidatesPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Candidates</h1>
        <p className="text-muted-foreground mt-1">All analyzed candidates</p>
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
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Role</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Best Score</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wider">Analyses</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c, i) => (
              <tr key={i} className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors cursor-pointer">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{c.role}</td>
                <td className="px-6 py-4">
                  <span className={`text-sm font-bold ${
                    c.score >= 80 ? "text-success" : c.score >= 65 ? "text-primary" : "text-destructive"
                  }`}>{c.score}</span>
                </td>
                <td className="px-6 py-4 text-sm text-muted-foreground">{c.analyses}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
