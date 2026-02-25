import { FileText, Plus, Search, X, Check } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialJobs = [
  { id: 1, title: "Sr. React Developer", department: "Engineering", skills: "React, TypeScript, Node.js", candidates: 12, status: "Active" },
  { id: 2, title: "Backend Engineer", department: "Engineering", skills: "Python, FastAPI, PostgreSQL", candidates: 8, status: "Active" },
  { id: 3, title: "DevOps Lead", department: "Infrastructure", skills: "AWS, Docker, Kubernetes", candidates: 5, status: "Active" },
  { id: 4, title: "Data Scientist", department: "Data", skills: "Python, ML, TensorFlow", candidates: 15, status: "Draft" },
  { id: 5, title: "Product Manager", department: "Product", skills: "Agile, Roadmapping, Analytics", candidates: 6, status: "Closed" },
];

export default function JobsPage() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newJob, setNewJob] = useState({ title: "", department: "", skills: "" });

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.department.toLowerCase().includes(search.toLowerCase()) ||
    j.skills.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = () => {
    if (!newJob.title || !newJob.department) {
      toast.error("Please fill in required fields");
      return;
    }
    setJobs(prev => [...prev, { id: prev.length + 1, ...newJob, candidates: 0, status: "Draft" }]);
    setNewJob({ title: "", department: "", skills: "" });
    setShowAdd(false);
    toast.success(`JD "${newJob.title}" created`);
  };

  const toggleStatus = (id: number) => {
    setJobs(prev => prev.map(j => j.id === id ? {
      ...j, status: j.status === "Active" ? "Closed" : j.status === "Draft" ? "Active" : "Active"
    } : j));
    toast.success("Status updated");
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Job Descriptions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage JDs for candidate analysis</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-2" size="sm">
          <Plus className="h-4 w-4" /> Upload JD
        </Button>
      </div>

      <div className="mb-5">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">No jobs found</div>
        ) : filtered.map((j) => (
          <div key={j.id} className="p-4 rounded-lg bg-card border border-border hover:shadow-sm transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm">{j.title}</h3>
                  <p className="text-xs text-muted-foreground">{j.department} · {j.skills}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{j.candidates} candidates</span>
                <button
                  onClick={() => toggleStatus(j.id)}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer transition-colors
                    ${j.status === "Active" ? "bg-success/10 text-success hover:bg-success/20" :
                      j.status === "Draft" ? "bg-warning/10 text-warning hover:bg-warning/20" :
                      "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  {j.status}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Job Description</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div>
              <Label className="text-xs mb-1 block">Job Title *</Label>
              <Input value={newJob.title} onChange={e => setNewJob(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Sr. React Developer" />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Department *</Label>
              <Input value={newJob.department} onChange={e => setNewJob(p => ({ ...p, department: e.target.value }))} placeholder="e.g. Engineering" />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Required Skills</Label>
              <Input value={newJob.skills} onChange={e => setNewJob(p => ({ ...p, skills: e.target.value }))} placeholder="e.g. React, TypeScript, Node.js" />
            </div>
            <Button onClick={handleAdd} className="w-full gap-2">
              <Check className="h-4 w-4" /> Create JD
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
