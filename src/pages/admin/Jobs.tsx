import { FileText, Plus, Search, X, Check, Upload, Loader2 } from "lucide-react";
import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

const departments = ["Engineering", "Product", "Design", "Data", "Infrastructure", "Marketing", "Sales", "HR"];
const experienceLevels = ["Intern", "Junior (0-2 yrs)", "Mid (2-5 yrs)", "Senior (5-8 yrs)", "Lead (8-12 yrs)", "Principal (12+ yrs)"];
const employmentTypes = ["Full-Time", "Part-Time", "Contract", "Freelance"];

const initialJobs = [
  { id: 1, title: "Sr. React Developer", department: "Engineering", skills: "React, TypeScript, Node.js", candidates: 12, status: "Active", experience: "Senior (5-8 yrs)", type: "Full-Time", description: "", location: "Bangalore" },
  { id: 2, title: "Backend Engineer", department: "Engineering", skills: "Python, FastAPI, PostgreSQL", candidates: 8, status: "Active", experience: "Mid (2-5 yrs)", type: "Full-Time", description: "", location: "Remote" },
  { id: 3, title: "DevOps Lead", department: "Infrastructure", skills: "AWS, Docker, Kubernetes", candidates: 5, status: "Active", experience: "Lead (8-12 yrs)", type: "Full-Time", description: "", location: "Hyderabad" },
  { id: 4, title: "Data Scientist", department: "Data", skills: "Python, ML, TensorFlow", candidates: 15, status: "Draft", experience: "Senior (5-8 yrs)", type: "Full-Time", description: "", location: "Bangalore" },
  { id: 5, title: "Product Manager", department: "Product", skills: "Agile, Roadmapping, Analytics", candidates: 6, status: "Closed", experience: "Senior (5-8 yrs)", type: "Full-Time", description: "", location: "Mumbai" },
];

const emptyForm = { title: "", department: "", skills: "", experience: "", type: "Full-Time", description: "", location: "", responsibilities: "", qualifications: "" };

export default function JobsPage() {
  const [jobs, setJobs] = useState(initialJobs);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newJob, setNewJob] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = jobs.filter(j =>
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.department.toLowerCase().includes(search.toLowerCase()) ||
    j.skills.toLowerCase().includes(search.toLowerCase())
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    toast.info("Extracting details from JD file...");
    // Simulate file parsing/extraction
    setTimeout(() => {
      setNewJob({
        title: "Senior Full Stack Engineer",
        department: "Engineering",
        skills: "React, Node.js, PostgreSQL, Docker, AWS",
        experience: "Senior (5-8 yrs)",
        type: "Full-Time",
        location: "Bangalore / Remote",
        description: "We are looking for a Senior Full Stack Engineer to join our core platform team. You will be responsible for designing, building, and maintaining scalable web applications.",
        responsibilities: "• Design and implement full-stack features\n• Lead code reviews and mentor junior developers\n• Collaborate with product and design teams\n• Optimize application performance\n• Write comprehensive tests",
        qualifications: "• 5+ years of experience in full-stack development\n• Strong proficiency in React and Node.js\n• Experience with PostgreSQL and cloud services\n• Excellent problem-solving skills",
      });
      setUploading(false);
      toast.success("JD details extracted successfully!");
    }, 1500);
  };

  const handleAdd = () => {
    if (!newJob.title || !newJob.department) {
      toast.error("Title and Department are required");
      return;
    }
    setJobs(prev => [...prev, {
      id: prev.length + 1,
      title: newJob.title,
      department: newJob.department,
      skills: newJob.skills,
      experience: newJob.experience,
      type: newJob.type,
      location: newJob.location,
      description: newJob.description,
      candidates: 0,
      status: "Draft",
    }]);
    setNewJob(emptyForm);
    setShowAdd(false);
    toast.success(`JD "${newJob.title}" created`);
  };

  const toggleStatus = (id: number) => {
    setJobs(prev => prev.map(j => j.id === id ? {
      ...j, status: j.status === "Active" ? "Closed" : "Active"
    } : j));
    toast.success("Status updated");
  };

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Job Descriptions</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage JDs for candidate analysis</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="gap-1.5" size="sm">
          <Plus className="h-3.5 w-3.5" /> Add JD
        </Button>
      </div>

      <div className="mb-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 h-9 text-sm" />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-3 w-3 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">No jobs found</div>
        ) : filtered.map((j) => (
          <div key={j.id} className="p-3 rounded-lg bg-card border border-border hover:shadow-sm transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{j.title}</h3>
                  <p className="text-xs text-muted-foreground">{j.department} · {j.skills}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground hidden sm:inline">{j.candidates} candidates</span>
                <button
                  onClick={() => toggleStatus(j.id)}
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer transition-colors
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

      {/* Enhanced Create JD Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">Create Job Description</DialogTitle>
          </DialogHeader>

          {/* File upload section */}
          <div className="rounded-lg border-2 border-dashed border-border p-4 text-center">
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileUpload} className="hidden" />
            {uploading ? (
              <div className="flex items-center justify-center gap-2 py-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm text-muted-foreground">Extracting details...</span>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()} className="w-full">
                <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
                <p className="text-sm font-medium text-foreground">Upload JD file to auto-fill</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">PDF, DOC, DOCX, TXT</p>
              </button>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Job Title *</Label>
                <Input value={newJob.title} onChange={e => setNewJob(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Sr. React Developer" className="h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Department *</Label>
                <Select value={newJob.department} onValueChange={v => setNewJob(p => ({ ...p, department: v }))}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Experience Level</Label>
                <Select value={newJob.experience} onValueChange={v => setNewJob(p => ({ ...p, experience: v }))}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs mb-1 block">Employment Type</Label>
                <Select value={newJob.type} onValueChange={v => setNewJob(p => ({ ...p, type: v }))}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {employmentTypes.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs mb-1 block">Location</Label>
              <Input value={newJob.location} onChange={e => setNewJob(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Bangalore / Remote" className="h-9 text-sm" />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Required Skills</Label>
              <Input value={newJob.skills} onChange={e => setNewJob(p => ({ ...p, skills: e.target.value }))} placeholder="e.g. React, TypeScript, Node.js" className="h-9 text-sm" />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Description</Label>
              <Textarea value={newJob.description} onChange={e => setNewJob(p => ({ ...p, description: e.target.value }))} placeholder="Brief description of the role..." rows={2} className="text-sm" />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Key Responsibilities</Label>
              <Textarea value={newJob.responsibilities} onChange={e => setNewJob(p => ({ ...p, responsibilities: e.target.value }))} placeholder="• Responsibility 1&#10;• Responsibility 2" rows={3} className="text-sm" />
            </div>

            <div>
              <Label className="text-xs mb-1 block">Qualifications</Label>
              <Textarea value={newJob.qualifications} onChange={e => setNewJob(p => ({ ...p, qualifications: e.target.value }))} placeholder="• Qualification 1&#10;• Qualification 2" rows={3} className="text-sm" />
            </div>

            <Button onClick={handleAdd} className="w-full gap-1.5">
              <Check className="h-3.5 w-3.5" /> Create JD
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
