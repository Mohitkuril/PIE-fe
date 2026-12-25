import { Plus, Eye, ChevronLeft, ChevronRight, Loader2, Settings, PlusCircle, Shield, ShieldOff, Download, Mail } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { superAdminApi, creditsApi, CREDIT_TYPE_LABEL, type CreditType, type SubscriptionPlan } from "@pie/api-client";
import {
  Badge, Button, cn, collectErrors, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, emailError, EmptyState, ErrorState,
  Field, focusFirstError, initials, Input, Label, MetricGrid, minLengthError, Page, PageHeader, PasswordInput, rangeText, requiredError,
  SearchInput, SectionCard, SEGMENT_LIST, segmentClass, Switch, TableSkeleton, Tabs, TabsContent, TabsList, TabsTrigger, useDebouncedValue,
} from "@pie/ui";
import { toast } from "sonner";
import type { AdminAccount, CompanyResume, CreditHistoryEntry, TeamUser } from "@pie/api-client";

const PAGE_SIZE = 20;
const RESUME_PAGE_SIZE = 20;
const EMPTY_ADMIN = { name: "", email: "", company: "", password: "" };
const SCOPE_LABEL: Record<string, string> = { BOTH: "PieHire", HIRE: "Hire", PIE: "PIE" };
const TAB = "rounded-none border-b-2 border-transparent px-4 py-3 font-medium data-[state=active]:border-ink data-[state=active]:bg-transparent data-[state=active]:shadow-none";

/** A table row that spans every column, for loading and empty states. */
function SpanRow({ cols, children }: { cols: number; children: React.ReactNode }) {
  return <tr><td colSpan={cols} className="py-8 text-center text-sm text-muted-foreground">{children}</td></tr>;
}

function Avatar({ name }: { name?: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs font-semibold text-ink-foreground" aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function StatusBadges({ admin }: { admin: AdminAccount }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      <Badge variant={admin.is_active ? "success" : "destructive"}>{admin.is_active ? "Active" : "Inactive"}</Badge>
      {admin.is_blocked && <Badge variant="warning">Blocked</Badge>}
    </span>
  );
}

export default function AdminsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 500);
  const [showAdd, setShowAdd] = useState(false);
  const [addErrors, setAddErrors] = useState<Record<string, string | undefined>>({});
  const [newAdmin, setNewAdmin] = useState(EMPTY_ADMIN);

  const [selectedAdmin, setSelectedAdmin] = useState<AdminAccount | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", is_active: true, is_blocked: false });
  const [grantActivationCredits, setGrantActivationCredits] = useState(true);
  const [showCredits, setShowCredits] = useState(false);
  const [creditForm, setCreditForm] = useState({ amount: 0, notes: "" });
  const [creditType, setCreditType] = useState<CreditType>("pie_report");
  const [planId, setPlanId] = useState<number | "">("");
  const [resumePage, setResumePage] = useState(1);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["super-admin-admins", page, PAGE_SIZE, debouncedSearch],
    queryFn: () => superAdminApi.getAdmins(page, PAGE_SIZE, debouncedSearch),
  });

  const createMutation = useMutation({
    mutationFn: () => superAdminApi.createCompany({
      company_name: newAdmin.company.trim(),
      admin_name: newAdmin.name.trim(),
      admin_email: newAdmin.email.trim(),
      admin_password: newAdmin.password,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin account created and active.");
      setShowAdd(false);
      setNewAdmin(EMPTY_ADMIN);
    },
    onError: (err: Error) => toast.error(err.message || "Failed to create admin"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof superAdminApi.updateCompany>[1] }) => superAdminApi.updateCompany(id, data),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      queryClient.invalidateQueries({ queryKey: ["sa-company-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["company-details"] });
      toast.success(res?.data?.activation_credits_granted ? "Admin activated with 1 Pie + 1 Hire credit" : "Admin updated successfully");
      setShowEdit(false);
      if (selectedAdmin && selectedAdmin.id === variables.id) {
        setSelectedAdmin((prev: AdminAccount | null) => ({ ...prev, ...variables.data }));
      }
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update admin"),
  });

  const creditMutation = useMutation({
    // PIE Report keeps the legacy endpoint (it also records the purchase); Hire credit types use the typed grant.
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof superAdminApi.assignCredits>[1] }) =>
      creditType === "pie_report" ? superAdminApi.assignCredits(id, data) : creditsApi.grantCredits(id, creditType, data.amount, data.notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      queryClient.invalidateQueries({ queryKey: ["sa-company-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["company-details"] });
      toast.success("Credits assigned successfully");
      setShowCredits(false);
      setCreditForm({ amount: 0, notes: "" });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to assign credits"),
  });

  // Wallets also carry the company's real plan, so load them for the details view too.
  const { data: companyWallets, isLoading: isLoadingWallets } = useQuery({
    queryKey: ["sa-company-wallets", selectedAdmin?.id],
    queryFn: () => creditsApi.getCompanyWallets(Number(selectedAdmin?.id)),
    enabled: (showCredits || showDetails) && !!selectedAdmin?.id,
  });

  const { data: plansData } = useQuery({
    queryKey: ["subscriptions"],
    queryFn: () => superAdminApi.getSubscriptions(),
    enabled: showCredits,
  });
  const planOptions: SubscriptionPlan[] = Array.isArray(plansData) ? plansData
    : Array.isArray(plansData?.data) ? plansData.data
    : Array.isArray(plansData?.data?.items) ? plansData.data.items : [];

  const planMutation = useMutation({
    mutationFn: ({ id, plan }: { id: number; plan: number }) => creditsApi.assignPlan(id, plan),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      queryClient.invalidateQueries({ queryKey: ["sa-company-wallets"] });
      toast.success(res?.message || "Plan assigned");
      setPlanId("");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to assign plan"),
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
    queryFn: () => superAdminApi.getCompanyResumes(selectedAdmin?.id, resumePage, RESUME_PAGE_SIZE),
    enabled: !!selectedAdmin?.id && showDetails,
  });

  const teamUsers: TeamUser[] = teamData?.data?.items || [];
  const teamTotal: number = teamData?.data?.total ?? teamUsers.length;
  const companyDetails = detailsData?.data || {};
  const creditHistory: CreditHistoryEntry[] = companyDetails.credit_history || [];
  const companyResumes: CompanyResume[] = resumesData?.data?.items || resumesData?.items || [];
  const resumesTotal: number = resumesData?.data?.total || resumesData?.total || 0;
  const resumesTotalPages = Math.ceil(resumesTotal / RESUME_PAGE_SIZE);
  const joined = companyDetails.joined_date && companyDetails.joined_date !== "N/A" ? new Date(companyDetails.joined_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : undefined;
  const num = (v: unknown) => (typeof v === "number" ? Math.abs(v) : undefined);

  const blockMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.blockCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin blocked successfully");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to block admin"),
  });

  const unblockMutation = useMutation({
    mutationFn: (id: number) => superAdminApi.unblockCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["super-admin-admins"] });
      toast.success("Admin unblocked successfully");
    },
    onError: (err: Error) => toast.error(err.message || "Failed to unblock admin"),
  });

  // Block or unblock the open company, then mirror the new state in the dialogs.
  const toggleBlock = () => {
    if (!selectedAdmin?.id) return;
    const next = !selectedAdmin.is_blocked;
    (next ? blockMutation : unblockMutation).mutate(selectedAdmin.id, {
      onSuccess: () => {
        setSelectedAdmin((prev: AdminAccount | null) => ({ ...prev, is_blocked: next }));
        setEditForm((p) => ({ ...p, is_blocked: next }));
      },
    });
  };
  const blockPending = blockMutation.isPending || unblockMutation.isPending;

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
    onError: (err: Error) => toast.error(err.message || "Failed to download resume"),
  });

  const adminList: AdminAccount[] = data?.data?.items || [];
  const totalCount: number = data?.data?.total || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = collectErrors({
      name: requiredError(newAdmin.name, "Name"),
      email: emailError(newAdmin.email),
      company: requiredError(newAdmin.company, "Company"),
      password: minLengthError(newAdmin.password, 8, "Password"),
    });
    setAddErrors(errors);
    if (Object.keys(errors).length) {
      focusFirstError(errors, "new-admin-");
      return;
    }
    createMutation.mutate();
  };

  const openDetails = (admin: AdminAccount) => {
    setSelectedAdmin(admin);
    setResumePage(1);
    setShowDetails(true);
  };

  const openEdit = () => {
    if (!selectedAdmin) return;
    setEditForm({ name: selectedAdmin.name || "", is_active: !!selectedAdmin.is_active, is_blocked: !!selectedAdmin.is_blocked });
    setGrantActivationCredits(true);
    setShowEdit(true);
  };

  const plan = companyWallets?.plan;
  // The credit option only applies when this save activates a company that is inactive now.
  const activating = !!selectedAdmin && !selectedAdmin.is_active && editForm.is_active;

  const saveEdit = () => {
    if (!selectedAdmin?.id) return;
    const data = activating ? { ...editForm, grant_activation_credits: grantActivationCredits } : editForm;
    updateMutation.mutate({ id: selectedAdmin.id, data });
  };

  return (
    <Page>
      <PageHeader
        eyebrow="Super Admin"
        title="Admins"
        description="One Admin per company. Open a company to see its team, credits and analysed resumes."
        actions={
          <Button onClick={() => setShowAdd(true)} className="gap-2">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add admin
          </Button>
        }
      />

      <SectionCard>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-(--panel-gutter) py-4">
          <SearchInput value={search} onChange={(v) => { setSearch(v); setPage(1); }} label="Search admins" placeholder="Search by name, email or company…" />
          <p className="label-mono text-muted-foreground" aria-live="polite">{isLoading ? "Loading…" : `${totalCount} admin${totalCount === 1 ? "" : "s"}`}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Company</th>
                <th>Industry</th>
                <th className="!text-right">PIE credits left</th>
                <th>Status</th>
                <th><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="!p-0"><TableSkeleton rows={6} columns={6} /></td></tr>
              ) : isError ? (
                <tr><td colSpan={6}><ErrorState title="Couldn't load admins" error={error} onRetry={() => refetch()} /></td></tr>
              ) : adminList.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={Shield}
                      title={search ? "No admins match your search" : "No admins yet"}
                      description={search ? "Try a different name, email or company." : "Add an admin to set up the first company."}
                      action={search ? <Button size="sm" variant="outline" onClick={() => { setSearch(""); setPage(1); }}>Clear search</Button> : <Button size="sm" onClick={() => setShowAdd(true)}>Add admin</Button>}
                    />
                  </td>
                </tr>
              ) : (
                adminList.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <button type="button" onClick={() => openDetails(a)} className="group flex cursor-pointer items-center gap-3 rounded-sm text-left">
                        <Avatar name={a.admin_name || a.email} />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">{a.admin_name || "Unnamed admin"}</span>
                          <span className="block truncate text-xs text-muted-foreground">{a.email}</span>
                        </span>
                      </button>
                    </td>
                    <td className="text-sm text-foreground">{a.name || "—"}</td>
                    <td className="text-sm text-muted-foreground">{a.industry || "—"}</td>
                    <td className="text-right font-mono text-sm text-foreground">{a.remaining_credits ?? "—"}</td>
                    <td><StatusBadges admin={a} /></td>
                    <td className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => openDetails(a)} className="gap-1.5 text-muted-foreground hover:text-foreground" aria-label={`View details for ${a.admin_name || a.email}`}>
                        <Eye className="h-4 w-4" aria-hidden="true" /> View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && !isError && totalCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-(--panel-gutter) py-3">
            <p className="text-xs text-muted-foreground">{rangeText(page, PAGE_SIZE, totalCount, "admins")}</p>
            {totalPages > 1 && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Button variant="outline" size="icon" aria-label="Previous page" className="h-8 w-8" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="font-mono">Page {page} of {totalPages}</span>
                <Button variant="outline" size="icon" aria-label="Next page" className="h-8 w-8" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* Edit company */}
      <Dialog open={showEdit} onOpenChange={setShowEdit}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit company</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Field id="edit-company-name" label="Company name">
              <Input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
            </Field>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <Label htmlFor="edit-company-active" className="text-sm font-medium">Account active</Label>
                <p className="text-xs text-muted-foreground">Inactive companies can't sign in. Saved with the button below.</p>
              </div>
              <Switch id="edit-company-active" checked={editForm.is_active} onCheckedChange={(v) => setEditForm(p => ({ ...p, is_active: v }))} />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium">{editForm.is_blocked ? "Blocked" : "Not blocked"}</p>
                <p className="text-xs text-muted-foreground">Blocking takes effect straight away.</p>
              </div>
              <Button variant="outline" size="sm" onClick={toggleBlock} disabled={blockPending}>
                {editForm.is_blocked ? "Unblock now" : "Block now"}
              </Button>
            </div>
            {activating && (
              <div className="flex items-start gap-3 rounded-xl border border-border p-4">
                <input
                  type="checkbox"
                  id="edit-company-activation-credits"
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded border-input accent-primary"
                  checked={grantActivationCredits}
                  onChange={(e) => setGrantActivationCredits(e.target.checked)}
                />
                <div>
                  <Label htmlFor="edit-company-activation-credits" className="text-sm font-medium cursor-pointer">Give 1 Pie + 1 Hire credit</Label>
                  <p className="text-xs text-muted-foreground">Added once, when this company is activated.</p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEdit(false)}>Cancel</Button>
            <Button onClick={saveEdit} loading={updateMutation.isPending}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Credits and plan */}
      <Dialog open={showCredits} onOpenChange={setShowCredits}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>Credits &amp; plan · {selectedAdmin?.name}</DialogTitle></DialogHeader>
          {companyWallets && (
            <div data-testid="sa-wallets" className="overflow-hidden rounded-xl border border-border">
              <MetricGrid items={companyWallets.wallets.map((w) => ({ label: w.label, value: w.balance, hint: w.enabled ? undefined : "not in plan" }))} />
            </div>
          )}
          <form
            noValidate
            className="space-y-4"
            onSubmit={(e) => { e.preventDefault(); if (selectedAdmin?.id && creditForm.amount > 0) creditMutation.mutate({ id: selectedAdmin.id, data: creditForm }); }}
          >
            <div className="space-y-1.5">
              <span className="text-xs font-medium" id="credit-type-label">Credit type</span>
              <div className={SEGMENT_LIST} role="group" aria-labelledby="credit-type-label">
                {(Object.keys(CREDIT_TYPE_LABEL) as CreditType[]).map((t) => (
                  <button key={t} type="button" aria-pressed={creditType === t} className={segmentClass(creditType === t)} onClick={() => setCreditType(t)}>
                    {CREDIT_TYPE_LABEL[t]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
              <Field id="credit-amount" label="Amount" required>
                <Input type="number" min={1} value={creditForm.amount || ""} onChange={e => setCreditForm(p => ({ ...p, amount: parseInt(e.target.value) || 0 }))} />
              </Field>
              <Field id="credit-notes" label="Notes">
                <Input value={creditForm.notes} onChange={e => setCreditForm(p => ({ ...p, notes: e.target.value }))} placeholder="Reason for assignment…" />
              </Field>
            </div>
            <div className="flex justify-end">
              <Button type="submit" loading={creditMutation.isPending} disabled={creditForm.amount <= 0}>
                Add {creditForm.amount > 0 ? creditForm.amount : ""} {CREDIT_TYPE_LABEL[creditType]} credits
              </Button>
            </div>
          </form>
          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="assign-plan" className="text-xs font-medium">Subscription plan</Label>
            <p className="text-xs text-muted-foreground">
              Current: {plan ? `${plan.name} (${SCOPE_LABEL[plan.product_scope] ?? plan.product_scope})` : "none"}. Assigning grants the plan's credits and sets the Admin's features to the plan scope.
            </p>
            <div className="flex gap-2">
              <select
                id="assign-plan"
                aria-label="Subscription plan"
                value={planId}
                onChange={(e) => setPlanId(e.target.value ? Number(e.target.value) : "")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select a plan</option>
                {planOptions.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} · {SCOPE_LABEL[p.product_scope] ?? "PIE"}</option>
                ))}
              </select>
              <Button
                variant="outline"
                loading={planMutation.isPending}
                disabled={!planId}
                onClick={() => planId && planMutation.mutate({ id: Number(selectedAdmin?.id), plan: planId })}
              >
                Assign
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add admin */}
      <Dialog open={showAdd} onOpenChange={(open) => { setShowAdd(open); if (!open) setAddErrors({}); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add admin</DialogTitle></DialogHeader>
          <form onSubmit={handleAdd} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="new-admin-name" label="Name" error={addErrors.name} required>
                <Input value={newAdmin.name} onChange={e => setNewAdmin(p => ({ ...p, name: e.target.value }))} placeholder="Full name" />
              </Field>
              <Field id="new-admin-company" label="Company" error={addErrors.company} required>
                <Input value={newAdmin.company} onChange={e => setNewAdmin(p => ({ ...p, company: e.target.value }))} placeholder="Company name" />
              </Field>
            </div>
            <Field id="new-admin-email" label="Email" error={addErrors.email} required>
              <Input type="email" value={newAdmin.email} onChange={e => setNewAdmin(p => ({ ...p, email: e.target.value }))} placeholder="admin@company.com" />
            </Field>
            <Field id="new-admin-password" label="Temporary password" error={addErrors.password} hint="At least 8 characters" required>
              <PasswordInput autoComplete="new-password" value={newAdmin.password} onChange={e => setNewAdmin(p => ({ ...p, password: e.target.value }))} />
            </Field>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button type="submit" loading={createMutation.isPending}>Create admin account</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Company details */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="flex max-h-[88vh] max-w-4xl flex-col overflow-hidden p-0">
          {selectedAdmin && (
            <>
              <div className="bg-ink text-ink-foreground">
                <div className="flex flex-col gap-4 px-6 pt-6 sm:flex-row sm:items-end sm:justify-between sm:pr-12">
                  <DialogHeader className="min-w-0 space-y-0 text-left">
                    <p className="label-mono text-ink-muted">Company</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      <DialogTitle className="font-display text-2xl font-semibold text-ink-foreground">{selectedAdmin.name || "Unnamed company"}</DialogTitle>
                      <StatusBadges admin={selectedAdmin} />
                    </div>
                    <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-muted">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {selectedAdmin.admin_name ? `${selectedAdmin.admin_name} · ` : ""}{selectedAdmin.email}
                      {joined && <span>· joined {joined}</span>}
                    </p>
                  </DialogHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" variant="secondary" className="gap-1.5" onClick={openEdit}>
                      <Settings className="h-4 w-4" aria-hidden="true" /> Edit
                    </Button>
                    <Button size="sm" variant="secondary" className="gap-1.5" onClick={() => setShowCredits(true)}>
                      <PlusCircle className="h-4 w-4" aria-hidden="true" /> Credits &amp; plan
                    </Button>
                    <Button size="sm" variant="secondary" className="gap-1.5" onClick={toggleBlock} disabled={blockPending}>
                      {selectedAdmin.is_blocked ? <ShieldOff className="h-4 w-4" aria-hidden="true" /> : <Shield className="h-4 w-4" aria-hidden="true" />}
                      {selectedAdmin.is_blocked ? "Unblock" : "Block"}
                    </Button>
                  </div>
                </div>
                <MetricGrid tone="ink" loading={isLoadingDetails || isLoadingWallets} className="mt-6" items={[
                  { label: "Plan", value: plan?.name ?? (companyWallets ? "None" : undefined), hint: plan ? SCOPE_LABEL[plan.product_scope] : undefined, testId: "sa-plan" },
                  { label: "Analyses", value: num(companyDetails.total_analyses) },
                  { label: "Credits purchased", value: num(companyDetails.purchased_credits) },
                  { label: "Credits used", value: num(companyDetails.consumed_credits) },
                ]} />
              </div>

              <div className="flex-1 overflow-auto bg-background">
                <Tabs defaultValue="users" className="flex w-full flex-col">
                  <div className="sticky top-0 z-10 border-b border-border bg-background px-6">
                    <TabsList className="h-auto w-full justify-start rounded-none bg-transparent p-0">
                      <TabsTrigger value="users" className={TAB}>Team users ({isLoadingTeam ? "…" : teamTotal})</TabsTrigger>
                      <TabsTrigger value="credits" className={TAB}>Credit history</TabsTrigger>
                      <TabsTrigger value="resumes" className={TAB}>Resumes ({isLoadingResumes ? "…" : resumesTotal})</TabsTrigger>
                    </TabsList>
                  </div>

                  <div className="p-6">
                    <TabsContent value="users" className="mt-0 outline-hidden">
                      <div className="overflow-hidden rounded-xl border border-border">
                        <table className="data-table text-sm">
                          <thead><tr><th>User</th><th>Role</th><th>Status</th></tr></thead>
                          <tbody>
                            {isLoadingTeam ? (
                              <SpanRow cols={3}><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading team users…</SpanRow>
                            ) : teamUsers.length === 0 ? (
                              <SpanRow cols={3}>No users found for this company</SpanRow>
                            ) : teamUsers.map((u) => (
                              <tr key={u.id}>
                                <td>
                                  <p className="font-medium text-foreground">{u.name || u.admin_name || "Unnamed user"}</p>
                                  <p className="mt-0.5 text-xs text-muted-foreground">{u.email}</p>
                                </td>
                                <td className="text-muted-foreground">
                                  {u.role_id === 1 ? "Admin" : u.role_id === 2 ? "Analyzer" : u.role_id === 3 ? "Viewer" : u.role || "User"}
                                </td>
                                <td><Badge variant={u.is_active ? "success" : "muted"}>{u.is_active ? "Active" : "Inactive"}</Badge></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {teamTotal > teamUsers.length && (
                        <p className="mt-3 text-xs text-muted-foreground">Showing the first {teamUsers.length} of {teamTotal} users.</p>
                      )}
                    </TabsContent>

                    <TabsContent value="credits" className="mt-0 outline-hidden">
                      <div className="overflow-hidden rounded-xl border border-border">
                        <table className="data-table text-sm">
                          <thead><tr><th>Date</th><th>Credit</th><th>Description</th><th>Type</th><th className="!text-right">Amount</th></tr></thead>
                          <tbody>
                            {isLoadingDetails ? (
                              <SpanRow cols={5}><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading credit history…</SpanRow>
                            ) : creditHistory.length === 0 ? (
                              <SpanRow cols={5}>No credit history available</SpanRow>
                            ) : creditHistory.map((c, idx) => {
                              const added = c.type === "Purchased";
                              return (
                                <tr key={c.id || idx}>
                                  <td className="whitespace-nowrap font-mono text-xs text-muted-foreground">{c.date}</td>
                                  <td><Badge variant="muted">{c.credit || "—"}</Badge></td>
                                  <td className="font-medium text-foreground">{c.description}</td>
                                  <td><Badge variant={added ? "success" : "muted"}>{c.type}</Badge></td>
                                  <td className={cn("text-right font-mono font-semibold", added ? "text-success" : "text-destructive-text")}>
                                    {added ? "+" : "−"}{Math.abs(Number(c.amount) || 0)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </TabsContent>

                    <TabsContent value="resumes" className="mt-0 outline-hidden">
                      <div className="overflow-hidden rounded-xl border border-border">
                        <table className="data-table text-sm">
                          <thead><tr><th>Name</th><th>Role</th><th>Match</th><th className="!text-center">Score</th><th className="!text-right">Actions</th></tr></thead>
                          <tbody>
                            {isLoadingResumes ? (
                              <SpanRow cols={5}><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" />Loading resumes…</SpanRow>
                            ) : companyResumes.length === 0 ? (
                              <SpanRow cols={5}>No resumes found for this company</SpanRow>
                            ) : companyResumes.map((r) => {
                              const ctx = r.analysis?.raw_json?.global_context;
                              const downloading = downloadMutation.isPending && downloadMutation.variables?.resumeId === r.id;
                              return (
                                <tr key={r.id}>
                                  <td>
                                    <button
                                      type="button"
                                      disabled={!r.analysis?.id}
                                      className="cursor-pointer rounded-sm text-left font-medium text-primary hover:underline disabled:cursor-default disabled:text-foreground disabled:no-underline"
                                      onClick={() => r.analysis?.id && navigate(`/super-admin/report/${r.analysis.id}/${r.job_description_id || 0}?company_id=${r.company_id}`)}
                                    >
                                      {ctx?.candidate_name || r.file_name || "Unnamed resume"}
                                    </button>
                                  </td>
                                  <td className="text-foreground">{ctx?.target_role || "—"}</td>
                                  <td>{ctx?.overall_recommendation_label ? <Badge variant="outline">{ctx.overall_recommendation_label}</Badge> : "—"}</td>
                                  <td className="text-center font-mono font-semibold">{r.analysis?.score ?? "—"}</td>
                                  <td className="text-right">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      aria-label={`Download ${r.file_name || "resume"}`}
                                      onClick={() => selectedAdmin.id && downloadMutation.mutate({ companyId: selectedAdmin.id, resumeId: r.id, fileName: r.file_name })}
                                      disabled={downloading}
                                    >
                                      {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                                    </Button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>

                        {!isLoadingResumes && resumesTotal > 0 && (
                          <div className="flex items-center justify-between border-t border-border px-5 py-3">
                            <p className="text-xs text-muted-foreground">{rangeText(resumePage, RESUME_PAGE_SIZE, resumesTotal, "resumes")}</p>
                            {resumesTotalPages > 1 && (
                              <div className="flex items-center gap-2">
                                <Button variant="outline" size="icon" aria-label="Previous page" className="h-7 w-7" onClick={() => setResumePage(p => Math.max(1, p - 1))} disabled={resumePage === 1}>
                                  <ChevronLeft className="h-3 w-3" />
                                </Button>
                                <span className="font-mono text-xs text-muted-foreground">{resumePage} / {resumesTotalPages}</span>
                                <Button variant="outline" size="icon" aria-label="Next page" className="h-7 w-7" onClick={() => setResumePage(p => Math.min(resumesTotalPages, p + 1))} disabled={resumePage >= resumesTotalPages}>
                                  <ChevronRight className="h-3 w-3" />
                                </Button>
                              </div>
                            )}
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
    </Page>
  );
}
