import { FileText, Plus, Search, X, Check, Upload, Loader2, Edit2, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";

const departments = ["Engineering", "Product", "Design", "Data", "Infrastructure", "Marketing", "Sales", "HR"];
const experienceLevels = ["Intern", "Junior (0-2 yrs)", "Mid (2-5 yrs)", "Senior (5-8 yrs)", "Lead (8-12 yrs)", "Principal (12+ yrs)"];
const employmentTypes = ["Full-Time", "Part-Time", "Contract", "Freelance"];

const emptyForm = { title: "", department: "", skills: "", experience: "", type: "Full-Time", description: "", location: "", responsibilities: "", qualifications: "" };

export default function JobsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");
  
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newJob, setNewJob] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-jds", page, pageSize],
    queryFn: () => adminApi.getJDs(page, pageSize),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => adminApi.createJD(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      toast.success("Job Description created successfully");
      setShowAdd(false);
      setNewJob(emptyForm);
    },
    onError: (err: any) => toast.error(err.message || "Failed to create JD"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminApi.updateJD(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      toast.success("Job Description updated successfully");
      setShowAdd(false);
      setEditingId(null);
      setNewJob(emptyForm);
    },
    onError: (err: any) => toast.error(err.message || "Failed to update JD"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteJD(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      toast.success("Job Description deleted successfully");
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete JD"),
  });

  const jobsList = data?.data?.items || data?.data || data || [];
  
  const filtered = Array.isArray(jobsList) ? jobsList.filter((j: any) =>
    (j.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (j.department || "").toLowerCase().includes(search.toLowerCase())
  ) : [];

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
    
    // Only send the required parameters to the API
    const payload = {
      title: newJob.title,
      department: newJob.department,
      experience_level: newJob.experience || "Entry",
      description: newJob.description || "Description not provided",
      status: "OPEN"
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleEdit = (job: any) => {
    setEditingId(job.id || job.jd_id);
    setNewJob({
      title: job.title || "",
      department: job.department || "",
      skills: job.skills || "",
      experience: job.experience_level || job.experience || "",
      type: job.type || "Full-Time",
      description: job.description || "",
      location: job.location || "",
      responsibilities: job.responsibilities || "",
      qualifications: job.qualifications || "",
    });
    setShowAdd(true);
  };

  const toggleStatus = (job: any) => {
    const newStatus = job.status === "OPEN" ? "CLOSED" : "OPEN";
    const payload = {
      title: job.title,
      department: job.department,
      experience_level: job.experience_level || "Entry",
      description: job.description || "Description not provided",
      status: newStatus
    };
    updateMutation.mutate({ id: job.id || job.jd_id, data: payload });
  };

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Job Descriptions</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Manage JDs for candidate analysis</p>
        </div>
        <Button onClick={() => { setEditingId(null); setNewJob(emptyForm); setShowAdd(true); }} className="gap-1.5" size="sm">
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
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground flex flex-col items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <span className="text-sm">Loading JDs...</span>
          </div>
        ) : isError ? (
          <div className="text-center py-12 text-destructive text-sm font-medium">Failed to load JDs</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground text-sm">No jobs found</div>
        ) : filtered.map((j: any) => (
          <div key={j.id || j.jd_id} className="p-3 rounded-lg bg-card border border-border hover:shadow-sm transition-all group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm">{j.title}</h3>
                  <p className="text-xs text-muted-foreground">{j.department} {j.experience_level ? `· ${j.experience_level}` : ""}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground hidden sm:inline">{j.candidates || 0} candidates</span>
                <button
                  onClick={() => toggleStatus(j)}
                  disabled={updateMutation.isPending}
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer transition-colors disabled:opacity-50
                    ${j.status === "OPEN" || j.status === "Active" ? "bg-success/10 text-success hover:bg-success/20" :
                      j.status === "DRAFT" || j.status === "Draft" ? "bg-warning/10 text-warning hover:bg-warning/20" :
                      "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  {j.status || "OPEN"}
                </button>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground" onClick={() => handleEdit(j)}>
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => { if(confirm("Are you sure?")) deleteMutation.mutate(j.id || j.jd_id); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Enhanced Create/Edit JD Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base">{editingId ? "Edit Job Description" : "Create Job Description"}</DialogTitle>
          </DialogHeader>

          {/* File upload section */}
          {!editingId && (
            <>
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
            </>
          )}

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

            <Button onClick={handleAdd} disabled={createMutation.isPending || updateMutation.isPending} className="w-full gap-1.5">
              <Check className="h-3.5 w-3.5" /> {editingId ? "Save Changes" : "Create JD"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
