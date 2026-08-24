import { FileText, Plus, Search, X, Check, Upload, Loader2, Edit2, Trash2, MoreVertical, Briefcase, MapPin, Users, UserPlus, UserX, Shield } from "lucide-react";
import { useState, useRef } from "react";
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
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";

const departments = ["Engineering", "Product", "Design", "Data", "Infrastructure", "Marketing", "Sales", "HR"];
const experienceLevels = ["Intern", "Junior (0-2 yrs)", "Mid (2-5 yrs)", "Senior (5-8 yrs)", "Lead (8-12 yrs)", "Principal (12+ yrs)"];

const emptyForm = { title: "", department: "", skills: "", experience: "", description: "", budget: "" };

export default function JobsPage() {
  const { user } = useAuth();
  const isViewer = user?.originalRole?.toUpperCase() === "VIEWER";
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [experienceFilter, setExperienceFilter] = useState("ALL");
  
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newJob, setNewJob] = useState(emptyForm);
  const [assignedUserId, setAssignedUserId] = useState<string>("none");
  const [initialAssignedUserId, setInitialAssignedUserId] = useState<string>("none");
  const [uploading, setUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [parsedFileName, setParsedFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<any>(null);

  const queryStatus = statusFilter === "ALL" ? undefined : statusFilter;
  const queryExp = experienceFilter === "ALL" ? undefined : experienceFilter;
  const querySearch = search || undefined;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-jds", page, pageSize, querySearch, queryStatus, queryExp],
    queryFn: () => adminApi.getJDs(page, pageSize, querySearch, queryStatus, queryExp),
  });

  // Fetch team dashboard users for assignment dropdown
  const { data: teamDashboardData } = useQuery({
    queryKey: ["team-dashboard-users"],
    queryFn: () => adminApi.getTeamDashboard(),
  });
  const teamUsers = teamDashboardData?.data?.users || teamDashboardData?.users || [];
  const currentAssignedUser = teamUsers.find((u: any) => String(u.id) === String(assignedUserId));

  const createMutation = useMutation({
    mutationFn: (data: any) => adminApi.createJD(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
    },
    onError: (err: any) => toast.error(err.message || "Failed to create JD"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminApi.updateJD(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
    },
    onError: (err: any) => toast.error(err.message || "Failed to update JD"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteJD(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
      toast.success("Job Description deleted successfully");
      setDeleteModalOpen(false);
      setJobToDelete(null);
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete JD"),
  });

  const jobsList = data?.data?.items || data?.data || data || [];
  const filtered = Array.isArray(jobsList) ? jobsList : [];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setUploading(true);
    toast.info("Extracting details from JD file...");
    
    try {
      const formData = new FormData();
      formData.append("file", f);
      formData.append("raw_text", "");

      const response = await adminApi.parseJD(formData);
      const parsedData = response.data || {};
      
      setNewJob(prev => ({
        ...prev,
        title: parsedData.title || prev.title,
        department: parsedData.department || prev.department,
        skills: parsedData.skills ? (Array.isArray(parsedData.skills) ? parsedData.skills.join(", ") : parsedData.skills) : prev.skills,
        nice_to_have_skills: parsedData.nice_to_have_skills ? (Array.isArray(parsedData.nice_to_have_skills) ? parsedData.nice_to_have_skills.join(", ") : parsedData.nice_to_have_skills) : prev.nice_to_have_skills,
        experience: parsedData.experience_level || parsedData.experience || prev.experience,
        type: parsedData.type || prev.type,
        location: parsedData.location || prev.location,
        description: parsedData.description || parsedData.summary || prev.description,
        responsibilities: parsedData.responsibilities ? (Array.isArray(parsedData.responsibilities) ? parsedData.responsibilities.map((r: string) => `• ${r}`).join("\n") : parsedData.responsibilities) : prev.responsibilities,
        qualifications: parsedData.qualifications ? (Array.isArray(parsedData.qualifications) ? parsedData.qualifications.map((q: string) => `• ${q}`).join("\n") : parsedData.qualifications) : prev.qualifications,
      }));
      setParsedFileName(f.name);
      toast.success("JD details extracted successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to parse JD file");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleRevokeAssignment = async () => {
    const jobIdToRevoke = editingId;
    const userIdToRevoke = assignedUserId !== "none" ? Number(assignedUserId) : (initialAssignedUserId !== "none" ? Number(initialAssignedUserId) : null);

    if (jobIdToRevoke && userIdToRevoke) {
      setIsRevoking(true);
      try {
        await adminApi.revokeUserFromJD(jobIdToRevoke, userIdToRevoke);
        toast.success("User assignment revoked successfully!");
        setAssignedUserId("none");
        setInitialAssignedUserId("none");
        queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      } catch (err: any) {
        toast.error(err.message || "Failed to revoke user assignment");
      } finally {
        setIsRevoking(false);
      }
    } else {
      setAssignedUserId("none");
    }
  };

  const handleAdd = async () => {
    if (!newJob.title || !newJob.department || !newJob.experience || !newJob.description || !newJob.skills) {
      toast.error("Please fill in all required fields");
      return;
    }
    
    const payload = {
      title: newJob.title,
      department: newJob.department,
      experience_level: newJob.experience,
      description: newJob.description,
      budget: newJob.budget || "",
      status: "OPEN",
      must_have_skills: Array.isArray(newJob.skills) ? newJob.skills : newJob.skills.split(",").map(s => s.trim()).filter(Boolean)
    };

    setIsSubmitting(true);
    try {
      let targetJobId = editingId;
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data: payload });
        toast.success("Job Description updated successfully");
      } else {
        const res = await createMutation.mutateAsync(payload);
        targetJobId = res?.data?.id || res?.id || res?.data?.jd_id;
        toast.success("Job Description created successfully");
      }

      // Handle user assignment or revocation via API
      if (targetJobId) {
        const isRevoking = initialAssignedUserId !== "none" && (assignedUserId === "none" || assignedUserId !== initialAssignedUserId);
        const isAssigning = assignedUserId !== "none" && assignedUserId !== initialAssignedUserId;

        if (isRevoking) {
          try {
            await adminApi.revokeUserFromJD(targetJobId, Number(initialAssignedUserId));
            toast.success("Previous user assignment revoked!");
          } catch (revokeErr: any) {
            console.error("Revoke error", revokeErr);
          }
        }

        if (isAssigning) {
          try {
            await adminApi.assignUserToJD(targetJobId, Number(assignedUserId));
            toast.success("User assigned to job description successfully!");
          } catch (assignErr: any) {
            toast.error(assignErr.message || "Failed to assign user to job description");
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
      setShowAdd(false);
      setEditingId(null);
      setNewJob(emptyForm);
      setAssignedUserId("none");
      setInitialAssignedUserId("none");
      setParsedFileName(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to save Job Description");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (job: any) => {
    const initialUser = job.assigned_user_id || job.user_id ? String(job.assigned_user_id || job.user_id) : "none";
    setEditingId(job.id || job.jd_id);
    setNewJob({
      title: job.title || "",
      department: job.department || "",
      experience: job.experience_level || "",
      description: job.description || "",
      budget: job.budget || "",
      skills: Array.isArray(job.must_have_skills) ? job.must_have_skills.join(", ") : (job.must_have_skills || job.skills || ""),
    });
    setAssignedUserId(initialUser);
    setInitialAssignedUserId(initialUser);
    setParsedFileName(null);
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

  const confirmDelete = (job: any) => {
    setJobToDelete(job);
    setDeleteModalOpen(true);
  };

  return (
    <div className="p-4 lg:p-6 lg:p-8 animate-fade-in max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Job Descriptions</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage your organization's open roles.</p>
        </div>
        {!isViewer && (
          <Button onClick={() => { setEditingId(null); setNewJob(emptyForm); setAssignedUserId("none"); setInitialAssignedUserId("none"); setParsedFileName(null); setShowAdd(true); }} className="gap-2 shadow-sm">
            <Plus className="h-4 w-4" /> Add New JD
          </Button>
        )}
      </div>

      <div className="mb-6 bg-card p-1 rounded-lg border border-border/60 shadow-sm flex flex-col sm:flex-row items-center gap-2">
        <div className="flex-1 flex items-center w-full min-h-[44px]">
          <Search className="h-4 w-4 text-muted-foreground ml-3" />
          <Input 
            placeholder="Search roles or departments..." 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            className="border-0 shadow-none focus-visible:ring-0 bg-transparent flex-1" 
          />
          {search && (
            <Button variant="ghost" size="icon" onClick={() => setSearch("")} className="h-8 w-8 text-muted-foreground hover:text-foreground mr-1">
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto px-2 pb-2 sm:p-0 sm:pr-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[130px] h-9">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="OPEN">Open</SelectItem>
              <SelectItem value="CLOSED">Closed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={experienceFilter} onValueChange={setExperienceFilter}>
            <SelectTrigger className="w-full sm:w-[150px] h-9">
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              <SelectItem value="Intern">Intern</SelectItem>
              <SelectItem value="Entry">Entry</SelectItem>
              <SelectItem value="Mid">Mid</SelectItem>
              <SelectItem value="Senior">Senior</SelectItem>
              <SelectItem value="Principal">Principal</SelectItem>
              <SelectItem value="Director">Director</SelectItem>
              <SelectItem value="Executive">Executive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full py-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="text-sm text-muted-foreground font-medium">Loading Job Descriptions...</span>
          </div>
        ) : isError ? (
          <div className="col-span-full py-20 text-center">
            <p className="text-destructive font-medium text-lg">Failed to load Job Descriptions</p>
            <p className="text-muted-foreground mt-1">Please try refreshing the page.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No roles found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto mt-1">Get started by creating a new job description to begin analyzing candidates.</p>
            {!isViewer && (
              <Button onClick={() => { setEditingId(null); setNewJob(emptyForm); setAssignedUserId("none"); setInitialAssignedUserId("none"); setShowAdd(true); }} variant="outline" className="mt-4 gap-2">
                <Plus className="h-4 w-4" /> Create First JD
              </Button>
            )}
          </div>
        ) : filtered.map((j: any) => (
          <div key={j.id || j.jd_id} className="group relative flex flex-col rounded-xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200 overflow-hidden">
            <div className={`h-1.5 w-full ${j.status === 'OPEN' || j.status === 'Active' ? 'bg-success' : 'bg-muted'}`} />
            
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <Badge variant={j.status === "OPEN" || j.status === "Active" ? "success" : "secondary"} className="uppercase tracking-wider text-[10px]">
                  {j.status || "OPEN"}
                </Badge>
                {!isViewer && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      <DropdownMenuItem onClick={() => handleEdit(j)} className="cursor-pointer">
                        <Edit2 className="h-4 w-4 mr-2" /> Edit & Assign
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleStatus(j)} className="cursor-pointer">
                        <Briefcase className="h-4 w-4 mr-2" /> 
                        {j.status === "OPEN" ? "Mark Closed" : "Mark Open"}
                      </DropdownMenuItem>
                      {(j.assigned_user_id || j.user_id) && (
                        <DropdownMenuItem
                          onClick={async () => {
                            const jId = j.id || j.jd_id;
                            const uId = j.assigned_user_id || j.user_id;
                            try {
                              await adminApi.revokeUserFromJD(jId, uId);
                              toast.success("User access revoked from job description!");
                              queryClient.invalidateQueries({ queryKey: ["admin-jds"] });
                            } catch (e: any) {
                              toast.error(e.message || "Failed to revoke access");
                            }
                          }}
                          className="cursor-pointer text-destructive focus:text-destructive"
                        >
                          <UserX className="h-4 w-4 mr-2" /> Revoke Assignment
                        </DropdownMenuItem>
                      )}
                      <Separator className="my-1" />
                      <DropdownMenuItem onClick={() => confirmDelete(j)} className="cursor-pointer text-destructive focus:text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" /> Delete Role
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <h3 className="text-lg font-bold text-foreground leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-2">
                {j.title}
              </h3>
              
              <div className="flex items-center text-sm text-muted-foreground mb-4">
                <span className="font-medium text-foreground">{j.department}</span>
              </div>

              <div className="mt-auto space-y-2 pt-4 border-t border-border/50">
                {j.experience_level && (
                  <div className="flex items-center text-xs text-muted-foreground gap-2">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span className="truncate">{j.experience_level}</span>
                  </div>
                )}
                <div className="flex items-center text-xs text-muted-foreground gap-2">
                  <Users className="h-3.5 w-3.5" />
                  <span>{j.cvs_analyzed ?? j.candidates_analyzed ?? j.candidates ?? 0} Candidates Analyzed</span>
                </div>
                {(j.assigned_user_name || j.assigned_user_email || j.user_name) && (
                  <div className="flex items-center text-xs text-primary gap-2 pt-1">
                    <UserPlus className="h-3.5 w-3.5" />
                    <span className="font-medium truncate">Assigned to: {j.assigned_user_name || j.assigned_user_email || j.user_name}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal 
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => deleteMutation.mutate(jobToDelete?.id || jobToDelete?.jd_id)}
        title="Delete Job Description"
        description={`Are you sure you want to delete the role "${jobToDelete?.title}"? This action cannot be undone and will remove it from all active analyses.`}
        confirmText="Delete Role"
        isLoading={deleteMutation.isPending}
      />

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{editingId ? "Edit Job Description" : "Create New Job Role"}</DialogTitle>
          </DialogHeader>

          {!editingId && (
            <div className="rounded-xl border-2 border-dashed border-primary/20 bg-primary/5 p-6 text-center hover:bg-primary/10 transition-colors mt-2">
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" onChange={handleFileUpload} className="hidden" />
              {uploading ? (
                <div className="flex flex-col items-center justify-center py-2">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                  <span className="text-sm font-medium text-primary">Extracting role requirements...</span>
                </div>
              ) : parsedFileName ? (
                <div className="flex flex-col items-center justify-center py-2">
                  <div className="h-12 w-12 rounded-full bg-success/10 border border-success/20 flex items-center justify-center mb-3 shadow-sm">
                    <Check className="h-6 w-6 text-success" />
                  </div>
                  <p className="text-base font-semibold text-foreground">JD Parsed Successfully!</p>
                  <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto"><span className="font-semibold text-foreground">{parsedFileName}</span>
                  </p>
                  <button 
                    onClick={() => { setParsedFileName(null); setNewJob(emptyForm); }}
                    className="text-xs text-primary hover:underline mt-3"
                  >
                    Clear and upload another
                  </button>
                </div>
              ) : (
                <button onClick={() => fileRef.current?.click()} className="w-full h-full flex flex-col items-center">
                  <div className="h-12 w-12 rounded-full bg-background border border-border flex items-center justify-center mb-3 shadow-sm">
                    <Upload className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-base font-semibold text-foreground">Upload JD to Auto-Fill</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Drop your PDF or Word document here and our AI will extract the key details instantly.</p>
                </button>
              )}
            </div>
          )}

          <div className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Job Title <span className="text-destructive">*</span></Label>
                <Input value={newJob.title} onChange={e => setNewJob(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Senior Frontend Engineer" className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Department <span className="text-destructive">*</span></Label>
                <Select value={newJob.department} onValueChange={v => setNewJob(p => ({ ...p, department: v }))}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Experience Level <span className="text-destructive">*</span></Label>
                <Select value={newJob.experience} onValueChange={v => setNewJob(p => ({ ...p, experience: v }))}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Budget</Label>
                <Input value={newJob.budget} onChange={e => setNewJob(p => ({ ...p, budget: e.target.value }))} placeholder="e.g. $100k - $120k" className="h-10" />
              </div>
            </div>

            {/* Premium Team Assignment & Revoke Section */}
            <div className="space-y-3 p-4 rounded-xl border border-border/80 bg-secondary/20">
              <Label className="text-sm font-semibold flex items-center gap-2 text-foreground">
                <Users className="h-4 w-4 text-primary" /> Team Assignment
              </Label>

              {/* Dedicated Currently Assigned User Card */}
              {assignedUserId !== "none" && (
                <div className="p-3 rounded-lg border border-primary/30 bg-primary/5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                      {currentAssignedUser ? (currentAssignedUser.name || currentAssignedUser.email).charAt(0).toUpperCase() : "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">
                        {currentAssignedUser ? (currentAssignedUser.name || currentAssignedUser.email) : "Assigned Member"}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {currentAssignedUser?.email} {currentAssignedUser?.role ? `• ${currentAssignedUser.role}` : ""}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleRevokeAssignment}
                    disabled={isRevoking}
                    className="text-xs text-destructive border-destructive/30 hover:bg-destructive/10 hover:border-destructive gap-1.5 h-8 shrink-0"
                  >
                    {isRevoking ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserX className="h-3.5 w-3.5" />}
                    Revoke Access
                  </Button>
                </div>
              )}

              {/* Select or Reassign Dropdown */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  {assignedUserId !== "none" ? "Reassign to another member" : "Select team member to assign"}
                </Label>
                <Select value={assignedUserId} onValueChange={setAssignedUserId}>
                  <SelectTrigger className="h-10 bg-background">
                    <SelectValue placeholder="Select team member" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Unassigned / No Member</SelectItem>
                    {teamUsers.map((u: any) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name || u.email}{u.role ? ` - ${u.role}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Role Description <span className="text-destructive">*</span></Label>
              <Textarea value={newJob.description} onChange={e => setNewJob(p => ({ ...p, description: e.target.value }))} placeholder="Brief summary of the role and team..." rows={5} className="resize-y min-h-[120px]" />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium flex justify-between">
                <span>Must Have Skills <span className="text-destructive">*</span></span>
              </Label>
              <Input value={newJob.skills} onChange={e => setNewJob(p => ({ ...p, skills: e.target.value }))} placeholder="e.g. React, TypeScript, Node.js (comma separated)" className="h-10" />
            </div>

            <Button onClick={handleAdd} disabled={isSubmitting || createMutation.isPending || updateMutation.isPending} className="w-full h-11 mt-2 text-base font-medium">
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              {editingId ? "Save Changes" : "Publish Job Role"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
