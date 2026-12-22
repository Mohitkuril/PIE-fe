import { Plus, ChevronLeft, ChevronRight, Check, Upload, Loader2, Edit2, Trash2, MoreVertical, Briefcase, Users, UserX, Rocket, ExternalLink } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState, useRef } from "react";
import { Badge, BlockSkeleton, Button, collectErrors, ConfirmModal, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, EmptyState, ErrorState, Field, focusFirstError, Input, Label, Page, PageHeader, rangeText, SearchInput, SEGMENT_LIST, segmentClass, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Separator, requiredError, Textarea, useDebouncedValue } from "@pie/ui";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import { hasFeature, useAuth } from "@pie/auth";
import type { JobDescription, TeamUser } from "@pie/api-client";

const departments = ["Engineering", "Product", "Design", "Data", "Infrastructure", "Marketing", "Sales", "HR"];
const experienceLevels = ["Intern", "Junior (0-2 yrs)", "Mid (2-5 yrs)", "Senior (5-8 yrs)", "Lead (8-12 yrs)", "Principal (12+ yrs)"];

interface JobForm {
  title: string;
  department: string;
  skills: string;
  experience: string;
  description: string;
  budget: string;
  nice_to_have_skills?: string;
  type?: string;
  location?: string;
  responsibilities?: string;
  qualifications?: string;
}

const emptyForm: JobForm = { title: "", department: "", skills: "", experience: "", description: "", budget: "" };

export default function JobsPage() {
  const { user } = useAuth();
  const isViewer = user?.originalRole?.toUpperCase() === "VIEWER";
  // Shared Core: Admins with the HIRE feature can open a JD in PIE Hire ATS without re-uploading it.
  const canHire = hasFeature(user, "HIRE");
  const navigate = useNavigate();
  const base = useLocation().pathname.startsWith("/user") ? "/user" : "/admin";
  const queryClient = useQueryClient();
  const refreshJobs = () => {
    for (const key of ["dashboard-unified", "dashboard", "admin-jds"]) {
      void queryClient.invalidateQueries({ queryKey: [key] });
    }
  };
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
  const [jobErrors, setJobErrors] = useState<Record<string, string | undefined>>({});
  const [isRevoking, setIsRevoking] = useState(false);
  const [parsedFileName, setParsedFileName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobDescription | null>(null);

  const queryStatus = statusFilter === "ALL" ? undefined : statusFilter;
  const queryExp = experienceFilter === "ALL" ? undefined : experienceFilter;
  const debouncedSearch = useDebouncedValue(search.trim());
  const querySearch = debouncedSearch || undefined;
  const hasFilters = !!search || statusFilter !== "ALL" || experienceFilter !== "ALL";
  const clearFilters = () => { setSearch(""); setStatusFilter("ALL"); setExperienceFilter("ALL"); setPage(1); };

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-jds", page, pageSize, querySearch, queryStatus, queryExp],
    queryFn: () => adminApi.getJDs(page, pageSize, querySearch, queryStatus, queryExp),
  });

  // Fetch team dashboard users for assignment dropdown
  const { data: teamDashboardData } = useQuery({
    queryKey: ["team-dashboard-users"],
    queryFn: () => adminApi.getTeamDashboard(),
  });
  const teamUsers = teamDashboardData?.data?.users || teamDashboardData?.users || [];
  const currentAssignedUser = teamUsers.find((u: TeamUser) => String(u.id) === String(assignedUserId));

  const createMutation = useMutation({
    mutationFn: (data: Parameters<typeof adminApi.createJD>[0]) => adminApi.createJD(data),
    onSuccess: () => {
      refreshJobs();
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to create JD"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof adminApi.updateJD>[1] }) => adminApi.updateJD(id, data),
    onSuccess: () => {
      refreshJobs();
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update JD"),
  });

  const enableHiringMutation = useMutation({
    mutationFn: (id: number) => adminApi.enableHiring(id),
    onSuccess: (res) => {
      toast.success(res?.data?.created === false ? "Hiring was already active for this JD" : "Hiring enabled. This JD is now live in PIE Hire ATS.");
      refreshJobs();
    },
    onError: (err: Error) => toast.error(err.message || "Failed to enable hiring"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteJD(id),
    onSuccess: () => {
      refreshJobs();
      queryClient.invalidateQueries({ queryKey: ["admin-jds-dropdown"] });
      queryClient.invalidateQueries({ queryKey: ["comparison-jds"] });
      toast.success("Job Description deleted successfully");
      setDeleteModalOpen(false);
      setJobToDelete(null);
    },
    onError: (err: Error) => toast.error(err.message || "Failed to delete JD"),
  });

  const jobsList = data?.data?.items || data?.data || data || [];
  const filtered = Array.isArray(jobsList) ? jobsList : [];
  const totalJobs = Number(data?.data?.total ?? filtered.length) || 0;
  const totalPages = Math.max(1, Math.ceil(totalJobs / pageSize));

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
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to parse JD file");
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
        refreshJobs();
      } catch (err: unknown) {
        toast.error((err as Error).message || "Failed to revoke user assignment");
      } finally {
        setIsRevoking(false);
      }
    } else {
      setAssignedUserId("none");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const skillsText = Array.isArray(newJob.skills) ? newJob.skills.join(",") : newJob.skills;
    const errors = collectErrors({
      title: requiredError(newJob.title, "Job title"),
      department: newJob.department ? null : "Choose a department",
      experience: newJob.experience ? null : "Choose an experience level",
      description: requiredError(newJob.description, "Role description"),
      skills: requiredError(skillsText, "At least one skill"),
    });
    setJobErrors(errors);
    if (Object.keys(errors).length) {
      focusFirstError(errors, "job-");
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
          } catch (revokeErr: unknown) {
            console.error("Revoke error", revokeErr);
          }
        }

        if (isAssigning) {
          try {
            await adminApi.assignUserToJD(targetJobId, Number(assignedUserId));
            toast.success("User assigned to job description successfully!");
          } catch (assignErr: unknown) {
            toast.error((assignErr as Error).message || "Failed to assign user to job description");
          }
        }
      }

      refreshJobs();
      setShowAdd(false);
      setEditingId(null);
      setNewJob(emptyForm);
      setAssignedUserId("none");
      setInitialAssignedUserId("none");
      setParsedFileName(null);
    } catch (err: unknown) {
      toast.error((err as Error).message || "Failed to save Job Description");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (job: JobDescription) => {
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

  const toggleStatus = (job: JobDescription) => {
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

  const confirmDelete = (job: JobDescription) => {
    setJobToDelete(job);
    setDeleteModalOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    setNewJob(emptyForm);
    setAssignedUserId("none");
    setInitialAssignedUserId("none");
    setParsedFileName(null);
    setShowAdd(true);
  };

  return (
    <Page>
      <PageHeader
        eyebrow="PIE · Core"
        title="Job Descriptions"
        description="Create and manage your organization's open roles. Every CV analysis runs against one of these."
        actions={!isViewer && (
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add job description
          </Button>
        )}
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className={`${SEGMENT_LIST} shrink-0`} role="group" aria-label="Filter by status">
          {[["ALL", "All"], ["OPEN", "Open"], ["CLOSED", "Closed"]].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={statusFilter === value}
              className={segmentClass(statusFilter === value)}
              onClick={() => { setStatusFilter(value); setPage(1); }}
            >
              {label}
            </button>
          ))}
        </div>
        <SearchInput
          className="min-w-0 flex-[1_1_16rem] sm:max-w-none"
          label="Search job descriptions"
          placeholder="Search roles or departments…"
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
        />
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Select value={experienceFilter} onValueChange={(v) => { setExperienceFilter(v); setPage(1); }}>
            <SelectTrigger aria-label="Filter by level" className="h-10 min-w-0 flex-1 sm:w-48 sm:flex-none">
              <SelectValue placeholder="All levels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All levels</SelectItem>
              {experienceLevels.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          {hasFilters && <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
        {isLoading ? (
          <BlockSkeleton count={6} className="col-span-full sm:grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] lg:grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] [&>*]:h-64" />
        ) : isError ? (
          <ErrorState title="Couldn't load job descriptions" error={error} onRetry={() => refetch()} className="col-span-full rounded-card border border-border bg-card" />
        ) : filtered.length === 0 && hasFilters ? (
          <EmptyState
            title="No job descriptions match these filters"
            description="Try another search, or clear the filters."
            className="col-span-full rounded-card border border-dashed border-border"
            action={<Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No job descriptions yet"
            description="Create one to start analysing candidates against it."
            className="col-span-full rounded-card border border-dashed border-border"
            action={!isViewer && (
              <Button onClick={openCreate} variant="outline" className="gap-2">
                <Plus className="h-4 w-4" aria-hidden="true" /> Create your first one
              </Button>
            )}
          />
        ) : filtered.map((j: JobDescription) => {
          const id = j.id || j.jd_id;
          const isOpen = j.status === "OPEN" || j.status === "Active";
          const assignee = j.assigned_user_name || j.assigned_user_email || j.user_name;
          const enabling = enableHiringMutation.isPending && enableHiringMutation.variables === id;
          const showActions = (isOpen && !isViewer) || (canHire && (j.hiring_enabled || !isViewer));
          return (
            <article key={id} className="flex min-w-0 flex-col rounded-card border border-border bg-card shadow-card">
              <div className="flex min-h-12 items-center justify-between gap-3 px-5 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="label-mono inline-flex items-center gap-1.5 text-muted-foreground">
                    <span className={`size-2 rounded-full ${isOpen ? "bg-success" : "bg-muted-foreground/40"}`} aria-hidden="true" />
                    {j.status || "OPEN"}
                  </span>
                  {j.hiring_enabled && (
                    <Badge variant="outline" className="border-primary/40 text-primary" data-testid="hiring-active-badge">Hiring active</Badge>
                  )}
                </div>
                {!isViewer && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label={`Actions for ${j.title || "job"}`} className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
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
                              refreshJobs();
                            } catch (e: unknown) {
                              toast.error((e as Error).message || "Failed to revoke access");
                            }
                          }}
                          className="cursor-pointer text-destructive-text focus:text-destructive-text"
                        >
                          <UserX className="h-4 w-4 mr-2" /> Revoke Assignment
                        </DropdownMenuItem>
                      )}
                      <Separator className="my-1" />
                      <DropdownMenuItem onClick={() => confirmDelete(j)} className="cursor-pointer text-destructive-text focus:text-destructive-text">
                        <Trash2 className="h-4 w-4 mr-2" /> Delete Role
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="px-5 pt-3">
                <h3 title={j.title} className="line-clamp-2 font-display text-xl font-semibold leading-tight tracking-tight text-foreground [overflow-wrap:anywhere]">{j.title}</h3>
                <p className="mt-1 truncate text-sm text-muted-foreground">{[j.department, j.experience_level].filter(Boolean).join(" · ")}</p>
              </div>

              <div className="mt-auto flex items-end justify-between gap-4 px-5 pb-5 pt-6">
                <div className="shrink-0">
                  <p className="font-display text-[32px] font-semibold leading-none tabular-nums text-foreground">{j.cvs_analyzed ?? j.candidates_analyzed ?? j.candidates ?? 0}</p>
                  <p className="label-mono mt-1.5 text-muted-foreground">CVs analysed</p>
                </div>
                <div className="min-w-0 text-right">
                  <p className="label-mono text-muted-foreground">Assigned to</p>
                  <p title={assignee} className={`mt-1 truncate text-sm ${assignee ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{assignee || "No one yet"}</p>
                </div>
              </div>

              {showActions && (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 [&>button]:px-3">
                  {canHire && j.hiring_enabled && (
                    <Button variant="ghost" size="sm" className="gap-1.5" onClick={() => navigate("/hire/ats?view=roles")}>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /> Open in ATS
                    </Button>
                  )}
                  {canHire && !j.hiring_enabled && !isViewer && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1.5"
                      disabled={enabling}
                      onClick={() => { if (id) enableHiringMutation.mutate(id); }}
                    >
                      {enabling ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Rocket className="h-3.5 w-3.5" aria-hidden="true" />}
                      Enable Hiring
                    </Button>
                  )}
                  {isOpen && !isViewer && (
                    <Button variant="outline" size="sm" className="gap-1.5" onClick={() => navigate(`${base}/analysis?jd=${id}`)}>
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Analyse CVs
                    </Button>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!isLoading && !isError && totalJobs > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span aria-live="polite">{rangeText(page, pageSize, totalJobs, "job descriptions")}</span>
          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button aria-label="Previous page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>
              <span>Page {page} of {totalPages}</span>
              <Button aria-label="Next page" variant="outline" size="sm" className="h-8 w-8 p-0" disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      )}

      <ConfirmModal 
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => deleteMutation.mutate(jobToDelete?.id || jobToDelete?.jd_id)}
        title="Delete Job Description"
        description={`Are you sure you want to delete the role "${jobToDelete?.title}"? This action cannot be undone and will remove it from all active analyses.`}
        confirmText="Delete Role"
        isLoading={deleteMutation.isPending}
      />

      <Dialog open={showAdd} onOpenChange={(open) => { setShowAdd(open); if (!open) setJobErrors({}); }}>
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
                  <div className="h-12 w-12 rounded-full bg-success/10 border border-success/20 flex items-center justify-center mb-3 shadow-xs">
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
                  <div className="h-12 w-12 rounded-full bg-background border border-border flex items-center justify-center mb-3 shadow-xs">
                    <Upload className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-base font-semibold text-foreground">Upload JD to Auto-Fill</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Drop your PDF or Word document here and our AI will extract the key details instantly.</p>
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleAdd} noValidate className="space-y-4 mt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="job-title" label="Job Title" error={jobErrors.title} required>
                <Input value={newJob.title} onChange={e => setNewJob(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Senior Frontend Engineer" className="h-10" />
              </Field>
              <div className="space-y-1.5">
                <Label htmlFor="job-department" className="text-sm font-medium">Department <span className="text-destructive-text" aria-hidden="true">*</span></Label>
                <Select value={newJob.department} onValueChange={v => setNewJob(p => ({ ...p, department: v }))}>
                  <SelectTrigger id="job-department" className="h-10" aria-invalid={jobErrors.department ? true : undefined} aria-describedby={jobErrors.department ? "job-department-error" : undefined}>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
                {jobErrors.department && <p id="job-department-error" className="text-xs font-medium text-destructive-text">{jobErrors.department}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="job-experience" className="text-sm font-medium">Experience Level <span className="text-destructive-text" aria-hidden="true">*</span></Label>
                <Select value={newJob.experience} onValueChange={v => setNewJob(p => ({ ...p, experience: v }))}>
                  <SelectTrigger id="job-experience" className="h-10" aria-invalid={jobErrors.experience ? true : undefined} aria-describedby={jobErrors.experience ? "job-experience-error" : undefined}>
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                  </SelectContent>
                </Select>
                {jobErrors.experience && <p id="job-experience-error" className="text-xs font-medium text-destructive-text">{jobErrors.experience}</p>}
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
                    className="text-xs text-destructive-text border-destructive/30 hover:bg-destructive/10 hover:border-destructive gap-1.5 h-8 shrink-0"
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
                    {teamUsers.map((u: TeamUser) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name || u.email}{u.role ? ` - ${u.role}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Field id="job-description" label="Role Description" error={jobErrors.description} required>
              <Textarea value={newJob.description} onChange={e => setNewJob(p => ({ ...p, description: e.target.value }))} placeholder="Brief summary of the role and team..." rows={5} className="resize-y min-h-[120px]" />
            </Field>

            <Field id="job-skills" label="Must Have Skills" hint="Comma separated" error={jobErrors.skills} required>
              <Input value={newJob.skills} onChange={e => setNewJob(p => ({ ...p, skills: e.target.value }))} placeholder="e.g. React, TypeScript, Node.js (comma separated)" className="h-10" />
            </Field>

            <DialogFooter className="gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={() => { setShowAdd(false); setJobErrors({}); }}>Cancel</Button>
              <Button type="submit" loading={isSubmitting} disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? "Save Changes" : "Publish Job Role"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
