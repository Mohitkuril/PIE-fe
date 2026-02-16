import { FileText, Plus, Search } from "lucide-react";

const jobs = [
  { title: "Sr. React Developer", department: "Engineering", skills: "React, TypeScript, Node.js", candidates: 12, status: "Active" },
  { title: "Backend Engineer", department: "Engineering", skills: "Python, FastAPI, PostgreSQL", candidates: 8, status: "Active" },
  { title: "DevOps Lead", department: "Infrastructure", skills: "AWS, Docker, Kubernetes", candidates: 5, status: "Active" },
  { title: "Data Scientist", department: "Data", skills: "Python, ML, TensorFlow", candidates: 15, status: "Draft" },
  { title: "Product Manager", department: "Product", skills: "Agile, Roadmapping, Analytics", candidates: 6, status: "Closed" },
];

export default function JobsPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Job Descriptions</h1>
          <p className="text-muted-foreground mt-1">Manage your JDs for candidate analysis</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all">
          <Plus className="h-4 w-4" /> Upload JD
        </button>
      </div>

      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            placeholder="Search jobs..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
          />
        </div>
      </div>

      <div className="space-y-3">
        {jobs.map((j, i) => (
          <div key={i} className="p-5 rounded-xl bg-card border border-border hover:border-primary/20 transition-all cursor-pointer">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{j.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{j.department} · {j.skills}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">{j.candidates} candidates</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${j.status === "Active" ? "bg-success/10 text-success" :
                    j.status === "Draft" ? "bg-warning/10 text-warning" :
                    "bg-muted text-muted-foreground"}`}>
                  {j.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
