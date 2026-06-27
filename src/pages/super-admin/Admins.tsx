import { Search, Plus, MoreVertical, X, Trash2, Eye, Calendar, CreditCard, Activity, Mail, ChevronLeft, ChevronRight, Loader2, Settings, PlusCircle, Shield, Download } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { superAdminApi } from "@/api/superAdmin";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

const initialAdmins = [
  { id: 1, name: "Rajesh Kumar", email: "rajesh@techcorp.com", company: "TechCorp", plan: "Enterprise", analyses: 245, status: "Active", joined: "2025-01-10", creditsPurchased: 1500, creditsUsed: 450 },
  { id: 2, name: "Sarah Chen", email: "sarah@innovatelab.com", company: "InnovateLab", plan: "Professional", analyses: 128, status: "Active", joined: "2025-03-22", creditsPurchased: 500, creditsUsed: 150 },
  { id: 3, name: "Mike Johnson", email: "mike@dataflow.io", company: "DataFlow", plan: "Starter", analyses: 34, status: "Trial", joined: "2026-04-05", creditsPurchased: 100, creditsUsed: 34 },
  { id: 4, name: "Priya Sharma", email: "priya@cloudnine.in", company: "CloudNine", plan: "Professional", analyses: 89, status: "Active", joined: "2025-11-14", creditsPurchased: 200, creditsUsed: 89 },
  { id: 5, name: "Alex Williams", email: "alex@startuphub.co", company: "StartupHub", plan: "Starter", analyses: 12, status: "Expired", joined: "2026-01-02", creditsPurchased: 50, creditsUsed: 12 },
  { id: 6, name: "Lisa Wang", email: "lisa@megacorp.com", company: "MegaCorp", plan: "Enterprise", analyses: 512, status: "Active", joined: "2024-08-30", creditsPurchased: 5000, creditsUsed: 512 },
];

const mockUsers = [
  { id: 101, name: "Alice Brown", email: "alice@company.com", role: "Manager", analyses: 45, status: "Active" },
  { id: 102, name: "Bob Smith", email: "bob@company.com", role: "User", analyses: 12, status: "Active" },
  { id: 103, name: "Charlie Davis", email: "charlie@company.com", role: "User", analyses: 0, status: "Inactive" },
  { id: 104, name: "Diana Prince", email: "diana@company.com", role: "Analyst", analyses: 89, status: "Active" },
];

const mockCreditHistory = [
  { id: 201, date: "2026-05-01", description: "Monthly Allocation", type: "Purchased", amount: 500 },
  { id: 202, date: "2026-04-25", description: "Candidate Report Export", type: "Used", amount: 5 },
  { id: 203, date: "2026-04-20", description: "CV Analysis (10 files)", type: "Used", amount: 10 },
  { id: 204, date: "2026-04-01", description: "Monthly Allocation", type: "Purchased", amount: 500 },
  { id: 205, date: "2026-03-15", description: "Bulk JD Generation", type: "Used", amount: 25 },
];

export default function AdminsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", company: "" });
  
  const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", is_active: true, is_blocked: false });

  const [showCredits, setShowCredits] = useState(false);
  const [creditForm, setCreditForm] = useState({ amount: 0, notes: "" });

  const [resumePage, setResumePage] = useState(1);
  const [resumePageSize] = useState(20);

  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      if (search !== debouncedSearch) {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["super-admin-admins", page, pageSize, debouncedSearch],
    queryFn: () => superAdminApi.getAdmins(page, pageSize, debouncedSearch),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => superAdminApi.updateCompany(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin updated successfully");
      setShowEdit(false);
      if (selectedAdmin && selectedAdmin.id === variables.id) {
        setSelectedAdmin((prev: any) => ({ ...prev, ...variables.data }));
      }
    },
    onError: (err: any) => toast.error(err.message || "Failed to update admin"),
  });

  const creditMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => superAdminApi.assignCredits(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Credits assigned successfully");
      setShowCredits(false);
      setCreditForm({ amount: 0, notes: "" });
    },
    onError: (err: any) => toast.error(err.message || "Failed to assign credits"),
  });

  const { data: teamData, isLoading: isLoadingTeam } = useQuery({
    queryKey: ["company-users", selectedAdmin?.id],
    queryFn: () => superAdminApi.getCompanyUsers(selectedAdmin?.id),
    enabled: !!selectedAdmin?.id && showDetails,
  });

  const { data: detailsData, isLoading: isLoadingDetails } = useQuery({
    queryKey: ["company-details", selectedAdmin?.id],
    queryFn: () => superAdminApi.getCompanyDetails(selectedAdmin?.id),
    enabled: !!selectedAdmin?.id && showDetails,
  });

  const { data: resumesData, isLoading: isLoadingResumes } = useQuery({
    queryKey: ["company-resumes", selectedAdmin?.id, resumePage],
    queryFn: () => superAdminApi.getCompanyResumes(selectedAdmin?.id, resumePage, resumePageSize),
    enabled: !!selectedAdmin?.id && showDetails,
  });

  const teamUsers = teamData?.data?.items || [];
  const companyDetails = detailsData?.data || {};
  const companyResumes = resumesData?.data?.items || resumesData?.items || [];
  const resumesTotal = resumesData?.data?.total || resumesData?.total || 0;
  const resumesTotalPages = Math.ceil(resumesTotal / resumePageSize);

  const blockMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.blockCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin blocked successfully");
    },
    onError: (err: any) => toast.error(err.message || "Failed to block admin"),
  });

  const unblockMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.unblockCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin unblocked successfully");
    },
    onError: (err: any) => toast.error(err.message || "Failed to unblock admin"),
  });

  const downloadMutation = useMutation({
    mutationFn: ({ companyId, resumeId, fileName }: { companyId: number, resumeId: number, fileName: string }) => 
      superAdminApi.downloadCompanyResume(companyId, resumeId).then(blob => ({ blob, fileName })),
    onSuccess: ({ blob, fileName }) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName || "resume.pdf";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success("Download started");
    },
    onError: (err: any) => toast.error(err.message || "Failed to download resume"),
  });

  const adminList = data?.data?.items || [];
  const totalCount = data?.data?.total || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  const filtered = adminList;

  const handleAdd = () => {
    if (!newAdmin.name || !newAdmin.email) { toast.error("Fill required fields"); return; }
    setAdmins(prev => [...prev, { id: prev.length + 1, ...newAdmin, plan: "Starter", analyses: 0, status: "Trial", joined: new Date().toISOString().split('T')[0], creditsPurchased: 0, creditsUsed: 0 }]);
    setNewAdmin({ name: "", email: "", company: "" });
    setShowAdd(false);
    toast.success(`Admin "${newAdmin.name}" added`);
  };

  const handleDelete = (id: number) => {
    setAdmins(prev => prev.filter(a => a.id !== id));
    toast.success("Admin removed");
  };

  const toggleStatus = (id: number) => {
    setAdmins(prev => prev.map(a => a.id === id ? { ...a, status: a.status === "Active" ? "Expired" : "Active" } : a));
    toast.success("Status updated");
  };

  const openDetails = (admin: any) => {
    setSelectedAdmin(admin);
    setShowDetails(true);
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Admins</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage admin accounts and oversee their team usage.</p>
        </div>
        <Button onClick={() => setShowAdd(true)} size="sm" className="gap-2">
          <Plus className="h-4 w-4" /> Add Admin
        </Button>
      </div>

      <div className="mb-5">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search admins..." className="pl-9" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="h-3.5 w-3.5 text-muted-foreground" /></button>}
        </div>
      </div>

      <div className="rounded-lg bg-card border border-border overflow-hidden shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Admin</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Company</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Industry</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Credits</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Status</th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    <p className="text-xs text-muted-foreground font-medium">Fetching admins...</p>
                  </div>
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan={6} className="py-12 text-center">
                  <p className="text-sm text-destructive font-medium">Failed to load admins</p>
                  <p className="text-xs text-muted-foreground">{(error as any)?.message}</p>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-muted-foreground">No admins found</td>
              </tr>
            ) : (
              filtered.map((a: any) => (
                <tr key={a.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors group">
                  <td className="px-4 py-3 cursor-pointer" onClick={() => openDetails(a)}>
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{a.admin_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{a.email}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.name || "-"}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{a.industry || "N/A"}</td>
                  <td className="px-4 py-3 text-sm text-foreground font-medium">{a.remaining_credits ?? 0}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.is_active ? "success" : "destructive"}>
                      {a.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-left">
                    <Button variant="ghost" size="sm" onClick={() => openDetails(a)} className="text-muted-foreground hover:text-foreground">
                      <Eye className="h-4 w-4 mr-2" /> View Details
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        {!isLoading && !isError && totalCount > 0 && (
          <div className="px-4 py-3 border-t border-border bg-secondary/10 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Showing <span className="font-medium text-foreground">{Math.min(filtered.length, pageSize)}</span> of <span className="font-medium text-foreground">{totalCount}</span> admins
            </p>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8" 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <Button 
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      size="sm"
                      className="h-8 w-8 text-xs p-0"
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
                {totalPages > 5 && <span className="text-muted-foreground px-1">...</span>}
              </div>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8" 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages || totalPages === 0}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Admin / Company</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm mb-1.5 block">Company Name</Label>
              <Input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <p className="text-sm font-medium">Account Status</p>
                <p className="text-xs text-muted-foreground">Is this company active?</p>
              </div>
              <input 
                type="checkbox" 
                checked={editForm.is_active} 
                onChange={e => setEditForm(p => ({ ...p, is_active: e.target.checked }))} 
                className="h-4 w-4 accent-primary"
              />
            </div>
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div>
                <p className="text-sm font-medium">Blocked Status</p>
                <p className="text-xs text-muted-foreground">{editForm.is_blocked ? "Account is currently blocked" : "Account is active"}</p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  if (editForm.is_blocked) {
                    unblockMutation.mutate(selectedAdmin.id, {
                      onSuccess: () => setEditForm(p => ({ ...p, is_blocked: false }))
                    });
                  } else {
                    blockMutation.mutate(selectedAdmin.id, {
                      onSuccess: () => setEditForm(p => ({ ...p, is_blocked: true }))
                    });
                  }
                }}
                disabled={blockMutation.isPending || unblockMutation.isPending}
              >
                {editForm.is_blocked ? "Unblock Now" : "Block Now"}
              </Button>
            </div>
            <Button 
              onClick={() => updateMutation.mutate({ id: selectedAdmin.id, data: editForm })} 
              disabled={updateMutation.isPending}
              className="w-full mt-2"
            >
              {updateMutation.isPending ? "Updating..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCredits} onOpenChange={setShowCredits}>
        <DialogContent>
          <DialogHeader><DialogTitle>Assign Credits</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm mb-1.5 block">Amount</Label>
              <Input 
                type="number" 
                value={creditForm.amount} 
                onChange={e => setCreditForm(p => ({ ...p, amount: parseInt(e.target.value) || 0 }))} 
              />
            </div>
            <div>
              <Label className="text-sm mb-1.5 block">Notes</Label>
              <Input 
                value={creditForm.notes} 
                onChange={e => setCreditForm(p => ({ ...p, notes: e.target.value }))} 
                placeholder="Reason for assignment..."
              />
            </div>
            <Button 
              onClick={() => creditMutation.mutate({ id: selectedAdmin.id, data: creditForm })} 
              disabled={creditMutation.isPending}
              className="w-full mt-2"
            >
              {creditMutation.isPending ? "Assigning..." : "Assign Credits"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add Admin</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <Label className="text-sm mb-1.5 block">Name <span className="text-destructive">*</span></Label>
              <Input value={newAdmin.name} onChange={e => setNewAdmin(p => ({ ...p, name: e.target.value }))} placeholder="Full name" />
            </div>
            <div>
              <Label className="text-sm mb-1.5 block">Email <span className="text-destructive">*</span></Label>
              <Input value={newAdmin.email} onChange={e => setNewAdmin(p => ({ ...p, email: e.target.value }))} placeholder="admin@company.com" />
            </div>
            <div>
              <Label className="text-sm mb-1.5 block">Company</Label>
              <Input value={newAdmin.company} onChange={e => setNewAdmin(p => ({ ...p, company: e.target.value }))} placeholder="Company name" />
            </div>
            <Button onClick={handleAdd} className="w-full mt-2">Create Admin Account</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col p-0">
          {selectedAdmin && (
            <>
              <div className="p-6 pb-4 border-b border-border bg-secondary/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pr-6">
                  <div>
                    <div className="flex items-center flex-wrap gap-3">
                      <h2 className="text-2xl font-bold text-foreground">
                        {selectedAdmin.name}
                      </h2>
                      <Badge variant={selectedAdmin.is_active ? "success" : "destructive"}>
                        {selectedAdmin.is_active ? "Active" : "Inactive"}
                      </Badge>
                      <div className="bg-background border border-border px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-sm">
                         <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Plan:</span>
                         <span className="text-xs font-bold text-primary">
                           {isLoadingDetails ? <Loader2 className="h-3 w-3 animate-spin" /> : companyDetails.current_plan || companyDetails.plan || "Starter"}
                         </span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5" /> {selectedAdmin.email} 
                      <span className="text-border">•</span> 
                      {selectedAdmin.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => {
                        setEditForm({ name: selectedAdmin.name || "", is_active: selectedAdmin.is_active, is_blocked: selectedAdmin.is_blocked });
                        setShowEdit(true);
                      }}
                    >
                      <Settings className="h-4 w-4 mr-1.5" /> Edit
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setShowCredits(true)}>
                      <PlusCircle className="h-4 w-4 mr-1.5" /> Credits
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className={selectedAdmin.is_blocked ? "text-success hover:text-success" : "text-warning hover:text-warning"}
                      onClick={() => {
                        if (selectedAdmin.is_blocked) {
                          unblockMutation.mutate(selectedAdmin.id, {
                            onSuccess: () => {
                              setSelectedAdmin((prev: any) => ({ ...prev, is_blocked: false }));
                            }
                          });
                        } else {
                          blockMutation.mutate(selectedAdmin.id, {
                            onSuccess: () => {
                              setSelectedAdmin((prev: any) => ({ ...prev, is_blocked: true }));
                            }
                          });
                        }
                      }}
                      disabled={blockMutation.isPending || unblockMutation.isPending}
                    >
                      {selectedAdmin.is_blocked ? <Activity className="h-4 w-4 mr-1.5" /> : <Shield className="h-4 w-4 mr-1.5" />}
                      {selectedAdmin.is_blocked ? "Unblock" : "Block"}
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  <div className="bg-background border border-border rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">Joined Date</span>
                    </div>
                    {isLoadingDetails ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : (
                      <p className="font-semibold text-lg text-foreground">
                        {companyDetails.joined_date || companyDetails.created_at ? new Date(companyDetails.joined_date || companyDetails.created_at).toLocaleDateString() : selectedAdmin.joined || "N/A"}
                      </p>
                    )}
                  </div>
                  <div className="bg-background border border-border rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <Activity className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">Total Analyses</span>
                    </div>
                    {isLoadingDetails ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : (
                      <p className="font-semibold text-lg text-foreground">{companyDetails.total_analyses ?? companyDetails.analyses ?? selectedAdmin.analyses ?? 0}</p>
                    )}
                  </div>
                  <div className="bg-background border border-border rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <CreditCard className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">Purchased</span>
                    </div>
                    {isLoadingDetails ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : (
                      <p className="font-semibold text-lg text-success">{companyDetails.purchased_credits ?? companyDetails.total_credits_purchased ?? 0} <span className="text-sm text-muted-foreground font-normal">credits</span></p>
                    )}
                  </div>
                  <div className="bg-background border border-border rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-muted-foreground mb-2">
                      <CreditCard className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-wider">Consumed</span>
                    </div>
                    {isLoadingDetails ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : (
                      <p className="font-semibold text-lg text-destructive">{companyDetails.consumed_credits ?? companyDetails.total_credits_used ?? 0} <span className="text-sm text-muted-foreground font-normal">credits</span></p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-background p-0">
                <Tabs defaultValue="users" className="w-full h-full flex flex-col">
                  <div className="px-6 pt-4 border-b border-border sticky top-0 bg-background z-10">
                    <TabsList className="w-full justify-start rounded-none h-auto p-0 bg-transparent">
                      <TabsTrigger value="users" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-medium">
                        Team Users ({teamUsers.length})
                      </TabsTrigger>
                      <TabsTrigger value="credits" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-medium">
                        Credit History
                      </TabsTrigger>
                      <TabsTrigger value="resumes" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-4 py-3 font-medium">
                        Resumes ({resumesTotal})
                      </TabsTrigger>
                    </TabsList>
                  </div>

                  <div className="p-6">
                    <TabsContent value="users" className="mt-0 outline-none">
                      <div className="rounded-lg border border-border overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-secondary/30 border-b border-border">
                            <tr>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">User Name</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {isLoadingTeam ? (
                              <tr>
                                <td colSpan={3} className="py-8 text-center text-muted-foreground">
                                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                                  Loading team users...
                                </td>
                              </tr>
                            ) : teamUsers.length === 0 ? (
                              <tr>
                                <td colSpan={3} className="py-8 text-center text-muted-foreground">No users found for this company</td>
                              </tr>
                            ) : (
                              teamUsers.map((u: any) => (
                                <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                  <td className="py-3 px-4">
                                    <p className="font-medium text-foreground">{u.name || u.admin_name || "N/A"}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5">{u.email}</p>
                                  </td>
                                  <td className="py-3 px-4 text-muted-foreground">
                                    {u.role_id === 1 ? "Admin" : u.role_id === 2 ? "Analyzer" : u.role_id === 3 ? "Viewer" : u.role || "User"}
                                  </td>
                                  <td className="py-3 px-4">
                                    <Badge variant={u.is_active ? "secondary" : "outline"} className="font-normal">
                                      {u.is_active ? "Active" : "Inactive"}
                                    </Badge>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>

                    <TabsContent value="credits" className="mt-0 outline-none">
                      <div className="rounded-lg border border-border overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-secondary/30 border-b border-border">
                            <tr>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Description</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Type</th>
                              <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Amount</th>
                            </tr>
                          </thead>
                          <tbody>
                            {isLoadingDetails ? (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-muted-foreground">
                                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                                  Loading credit history...
                                </td>
                              </tr>
                            ) : (companyDetails.credit_history || []).length === 0 ? (
                              <tr>
                                <td colSpan={4} className="py-8 text-center text-muted-foreground">No credit history available</td>
                              </tr>
                            ) : (
                              (companyDetails.credit_history || []).map((c: any, idx: number) => (
                                <tr key={c.id || idx} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                  <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{c.date}</td>
                                  <td className="py-3 px-4 text-foreground font-medium">{c.description}</td>
                                  <td className="py-3 px-4">
                                    <Badge variant={c.type === "Purchased" ? "default" : "secondary"} className="font-normal">
                                      {c.type}
                                    </Badge>
                                  </td>
                                  <td className={`py-3 px-4 text-right font-bold ${c.type === "Purchased" ? "text-success" : "text-destructive"}`}>
                                    {c.type === "Purchased" ? "+" : "-"}{c.amount}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>

                    <TabsContent value="resumes" className="mt-0 outline-none">
                      <div className="rounded-lg border border-border overflow-hidden">
                        <table className="w-full text-sm">
                          <thead className="bg-secondary/30 border-b border-border">
                            <tr>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Name</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Role</th>
                              <th className="text-left py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Match</th>
                              <th className="text-center py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Score</th>
                              <th className="text-right py-3 px-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {isLoadingResumes ? (
                              <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                                  Loading resumes...
                                </td>
                              </tr>
                            ) : companyResumes.length === 0 ? (
                              <tr>
                                <td colSpan={5} className="py-8 text-center text-muted-foreground">No resumes found for this company</td>
                              </tr>
                            ) : (
                              companyResumes.map((r: any) => (
                                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                                  <td className="py-3 px-4">
                                    <p 
                                      className="font-medium text-primary hover:underline cursor-pointer"
                                      onClick={() => {
                                        if (r.analysis?.id) {
                                          navigate(`/super-admin/report/${r.analysis.id}/${r.job_description_id || 0}?company_id=${r.company_id}`);
                                        }
                                      }}
                                    >
                                      {r.analysis?.raw_json?.global_context?.candidate_name || r.file_name || "N/A"}
                                    </p>
                                  </td>
                                  <td className="py-3 px-4">
                                    <p className="text-sm text-foreground">{r.analysis?.raw_json?.global_context?.target_role || "-"}</p>
                                  </td>
                                  <td className="py-3 px-4">
                                    <Badge variant="outline" className="font-medium">
                                      {r.analysis?.raw_json?.global_context?.overall_recommendation_label || "-"}
                                    </Badge>
                                  </td>
                                  <td className="py-3 px-4 text-center">
                                    <div className="inline-flex items-center justify-center font-bold text-sm bg-primary/10 text-primary px-2 py-1 rounded">
                                      {r.analysis?.score ?? "-"}
                                    </div>
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      onClick={() => downloadMutation.mutate({ companyId: selectedAdmin?.id, resumeId: r.id, fileName: r.file_name })}
                                      disabled={downloadMutation.isPending}
                                    >
                                      {downloadMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                                    </Button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                        
                        {!isLoadingResumes && resumesTotal > 0 && (
                          <div className="px-4 py-3 border-t border-border bg-secondary/10 flex items-center justify-between">
                            <p className="text-xs text-muted-foreground">
                              Showing <span className="font-medium text-foreground">{Math.min(companyResumes.length, resumePageSize)}</span> of <span className="font-medium text-foreground">{resumesTotal}</span> resumes
                            </p>
                            <div className="flex items-center gap-2">
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-7 w-7" 
                                onClick={() => setResumePage(p => Math.max(1, p - 1))}
                                disabled={resumePage === 1}
                              >
                                <ChevronLeft className="h-3 w-3" />
                              </Button>
                              <span className="text-xs text-muted-foreground">
                                {resumePage} / {resumesTotalPages}
                              </span>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                className="h-7 w-7" 
                                onClick={() => setResumePage(p => Math.min(resumesTotalPages, p + 1))}
                                disabled={resumePage === resumesTotalPages || resumesTotalPages === 0}
                              >
                                <ChevronRight className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </div>
                </Tabs>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
