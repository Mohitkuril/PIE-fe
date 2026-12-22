import { useState } from "react";
import { useAuth } from "@pie/auth";
import { toast } from "sonner";
import {
  Badge, Button, EmptyState, ErrorState, filterRows, InkPanel, Input, MetricGrid, nextSort, Page, PageHeader, SearchInput, SectionCard,
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SortableHead, sortRows,
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableSkeleton, type SortState,
} from "@pie/ui";
import { Users, UserCheck, UserX, Coins, MoreVertical, Trash2, UserPlus, BarChart3 } from "lucide-react";
import { Switch } from "@pie/ui";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@pie/ui";
import { collectErrors, ConfirmModal, emailError, Field, focusFirstError, minLengthError, PasswordInput, requiredError } from "@pie/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";
import type { CreditUsageItem, TeamUser } from "@pie/api-client";

type Usage = { id?: number | string; label: string; value: number };

export default function TeamManagementPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [manageUserId, setManageUserId] = useState<number | null>(null);
  const [editErrors, setEditErrors] = useState<Record<string, string | undefined>>({});
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>(null);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "",
    allocated_credits: 0
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createErrors, setCreateErrors] = useState<Record<string, string | undefined>>({});
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "VIEWER",
    allocated_credits: 0,
    phone_number: ""
  });

  const { data: dashboardData, isLoading: isLoadingDashboard, isError, error, refetch } = useQuery({
    queryKey: ["team-dashboard"],
    queryFn: () => adminApi.getTeamDashboard(),
  });

  const dashboard = dashboardData?.data || {};
  const summary = dashboard.summary || {};
  const teamUsers = dashboard.users || [];

  const updateMutation = useMutation({
    mutationFn: (data: { id: number; payload: Record<string, unknown> }) => adminApi.updateUser(data.id, data.payload),
    onSuccess: () => {
      toast.success("Changes saved");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setManageUserId(null);
    },
    onError: (err: Error) => toast.error(err.message || "Failed to update user"),
  });

  const createMutation = useMutation({
    mutationFn: (payload: Parameters<typeof adminApi.createUser>[0]) => adminApi.createUser(payload),
    onSuccess: () => {
      toast.success("User created. They can sign in with the email and password you set.");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setShowCreateModal(false);
      setCreateErrors({});
      setCreateForm({
        name: "",
        email: "",
        password: "",
        role: "VIEWER",
        allocated_credits: 0,
        phone_number: ""
      });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to create user"),
  });

  const handleCreateUser = (e?: React.FormEvent) => {
    e?.preventDefault();
    const errors = collectErrors({
      name: requiredError(createForm.name, "Name"),
      email: emailError(createForm.email),
      password: minLengthError(createForm.password, 8, "Password"),
      allocated_credits: createForm.allocated_credits < 0 ? "Credits can't be negative" : null,
    });
    setCreateErrors(errors);
    if (Object.keys(errors).length) {
      focusFirstError(errors, "create-user-");
      return;
    }
    createMutation.mutate({
      ...createForm,
      allocated_credits: Number(createForm.allocated_credits)
    });
  };

  const activateMutation = useMutation({
    mutationFn: (id: number) => adminApi.activateUser(id),
    onSuccess: () => {
      toast.success("User activated");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to activate user"),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => adminApi.deactivateUser(id),
    onSuccess: () => {
      toast.success("User deactivated");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
    },
    onError: (err: Error) => toast.error(err.message || "Failed to deactivate user"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteUser(id),
    onSuccess: () => {
      toast.success("User deleted");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setManageUserId(null);
      setUserToDelete(null);
    },
    onError: (err: Error) => toast.error(err.message || "Failed to delete user"),
  });

  const toggleStatus = (user: TeamUser) => {
    // Determine active status: usually `is_active` or checking `status` string
    const isActive = user.is_active ?? (user.status?.toLowerCase() !== "inactive");
    
    if (isActive) {
      deactivateMutation.mutate(user.id);
    } else {
      activateMutation.mutate(user.id);
    }
  };

  const openManageModal = (user: TeamUser) => {
    setEditForm({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "VIEWER",
      allocated_credits: user.allocated_credits || user.credits || 0
    });
    setEditErrors({});
    setManageUserId(user.id);
  };

  const handleUpdateUser = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!manageUserId) return;
    const errors = collectErrors({
      name: requiredError(editForm.name, "Name"),
      email: emailError(editForm.email),
      allocated_credits: editForm.allocated_credits < 0 ? "Credits can't be negative" : null,
    });
    setEditErrors(errors);
    if (Object.keys(errors).length) {
      focusFirstError(errors, "edit-user-");
      return;
    }
    updateMutation.mutate({
      id: manageUserId,
      payload: {
        ...editForm,
        allocated_credits: Number(editForm.allocated_credits)
      }
    });
  };

  const canManageTeam = user?.role?.toLowerCase() === "admin";
  const creditUsage = (dashboard.credit_usage || [])
    .map((item: CreditUsageItem): Usage => ({ id: item.user_id, label: item.name || `User ${item.user_id}`, value: Number(item.credits_used) || 0 }))
    .sort((a: Usage, b: Usage) => b.value - a.value);
  const maxUsage = Math.max(1, ...creditUsage.map((u: Usage) => u.value));

  const totalUsersCount = summary.total_users ?? teamUsers.length;
  const activeUsers = summary.active_users ?? teamUsers.filter((member: TeamUser) => member.is_active ?? member.status?.toLowerCase() !== "inactive").length;
  const blockedUsers = summary.inactive_users ?? (totalUsersCount - activeUsers);
  const totalAssignedCredits = summary.total_assigned_credits ?? teamUsers.reduce((sum: number, member: TeamUser) => sum + (Number(member.allocated_credits) || Number(member.credits) || 0), 0);

  const isPendingMutations = updateMutation.isPending || activateMutation.isPending || deactivateMutation.isPending || createMutation.isPending;
  const isLoading = isLoadingDashboard;

  const isActiveMember = (member: TeamUser) => member.is_active ?? (member.status?.toLowerCase() !== "inactive");
  const creditsOf = (member: TeamUser) => Number(member.allocated_credits || member.credits || 0);
  const shownUsers = sortRows(
    filterRows<TeamUser>(teamUsers, search, (m) => [m.name, m.email, m.role]),
    sort,
    (m, key) => key === "name" ? (m.name || m.email) : key === "status" ? (isActiveMember(m) ? "Active" : "Deactivated") : key === "role" ? m.role : creditsOf(m),
  );
  const onSort = (key: string) => setSort((cur) => nextSort(cur, key));
  const statValue = (v: number) => (isError ? "—" : v);

  return (
    <Page>
      <PageHeader
        eyebrow="PIE · Admin"
        title="Team Management"
        description="Add people, set their role and credits, and turn access on or off."
        actions={canManageTeam && (
          <Button onClick={() => setShowCreateModal(true)} className="gap-2">
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Create user
          </Button>
        )}
      />

      {isError && (
        <SectionCard><ErrorState title="Couldn't load your team" error={error} onRetry={() => refetch()} /></SectionCard>
      )}

      <InkPanel
        eyebrow="Team pulse"
        title={isLoading ? "Loading your team…" : isError ? "Team numbers unavailable" : `${activeUsers} of ${totalUsersCount} ${totalUsersCount === 1 ? "person" : "people"} active`}
        labelledBy="team-pulse-heading"
      >
        <MetricGrid tone="ink" loading={isLoading} className="mt-6" items={[
          { label: "Team users", icon: Users, value: statValue(totalUsersCount) },
          { label: "Active", icon: UserCheck, value: statValue(activeUsers) },
          { label: "Blocked / inactive", icon: UserX, value: statValue(blockedUsers) },
          { label: "Assigned credits", icon: Coins, value: statValue(totalAssignedCredits) },
        ]} />
      </InkPanel>

      <div className="grid gap-6 xl:grid-cols-3">
      <div className="min-w-0 xl:col-span-2">
      <SectionCard
        title="People"
        description={!isLoading && !isError && teamUsers.length > 0 ? `${shownUsers.length} of ${teamUsers.length} shown` : undefined}
        actions={teamUsers.length > 0 && <SearchInput value={search} onChange={setSearch} label="Search people" placeholder="Search name, email or role" />}
      >
        {isLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : isError ? null : teamUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No team members yet"
            description="Create a user or send an invitation to get started."
            action={canManageTeam && <Button size="sm" onClick={() => setShowCreateModal(true)}>Create user</Button>}
          />
        ) : shownUsers.length === 0 ? (
          <EmptyState title="No one matches your search" description="Try a different name or email." action={<Button size="sm" variant="outline" onClick={() => setSearch("")}>Clear search</Button>} />
        ) : (
          <Table className="min-w-[760px]" containerClassName="max-h-[70vh]">
            <TableHeader>
              <TableRow>
                <SortableHead label="User" sortKey="name" sort={sort} onSort={onSort} />
                <SortableHead label="Status" sortKey="status" sort={sort} onSort={onSort} />
                <SortableHead label="Role" sortKey="role" sort={sort} onSort={onSort} />
                <SortableHead label="Credits" sortKey="credits" sort={sort} onSort={onSort} align="right" />
                <TableHead>Access</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shownUsers.map((member: TeamUser) => {
                const isActive = isActiveMember(member);
                return (
                  <TableRow key={member.id} className={!isActive ? "text-muted-foreground" : undefined}>
                    <TableCell className="max-w-[280px]">
                      <p className="truncate text-sm font-medium text-foreground">{member.name || "Unnamed user"}</p>
                      <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={!isActive ? "destructive" : "secondary"}>{!isActive ? "Deactivated" : "Active"}</Badge>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="font-medium">{member.role || "VIEWER"}</Badge></TableCell>
                    <TableCell className="text-right font-semibold text-foreground">{creditsOf(member)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={isActive}
                          onCheckedChange={() => toggleStatus(member)}
                          disabled={isPendingMutations}
                          aria-label={`${isActive ? "Block" : "Unblock"} ${member.name || member.email}`}
                        />
                        <span className="w-14 text-xs text-muted-foreground">{isActive ? "On" : "Blocked"}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => openManageModal(member)}
                          className="ml-auto h-9 w-9"
                          aria-label={`Edit ${member.name || member.email}`}
                        >
                          <MoreVertical className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </SectionCard>
      </div>

      <SectionCard title="Credit usage" description="Credits each teammate has used, highest first">
        {isLoading ? (
          <div className="space-y-3 p-(--panel-gutter)">{[0, 1, 2].map((i) => <div key={i} className="h-8 animate-pulse rounded-md bg-muted" />)}</div>
        ) : isError ? null : creditUsage.length === 0 ? (
          <EmptyState icon={BarChart3} title="No credit usage yet" description="Usage shows here once your team runs analyses." />
        ) : (
          <ol className="space-y-4 p-(--panel-gutter)">
            {creditUsage.map((u: Usage) => (
              <li key={u.id ?? u.label}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-foreground">{u.label}</span>
                  <span className="font-mono text-xs text-muted-foreground">{u.value}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full rounded-full bg-primary motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${(u.value / maxUsage) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </SectionCard>
      </div>

      <Dialog open={!!manageUserId} onOpenChange={(open) => !open && setManageUserId(null)}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Edit user</DialogTitle>
          </DialogHeader>

          <form id="edit-user-form" onSubmit={handleUpdateUser} noValidate className="space-y-4 py-2">
            <Field id="edit-user-name" label="Full name" error={editErrors.name} required>
              <Input value={editForm.name} onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} placeholder="Full name" autoComplete="off" />
            </Field>
            <Field id="edit-user-email" label="Email address" error={editErrors.email} required>
              <Input value={editForm.email} onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))} placeholder="name@company.com" type="email" autoComplete="off" />
            </Field>
            <div className="space-y-1.5">
              <label className="text-sm font-medium" id="edit-user-role-label">Role</label>
              <Select value={editForm.role} onValueChange={v => setEditForm(p => ({ ...p, role: v }))}>
                <SelectTrigger aria-labelledby="edit-user-role-label"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                  <SelectItem value="ANALYZER">Analyzer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field id="edit-user-allocated_credits" label="Allocated credits" error={editErrors.allocated_credits}>
              <Input type="number" min={0} value={editForm.allocated_credits} onChange={e => setEditForm(p => ({ ...p, allocated_credits: Number(e.target.value) }))} />
            </Field>
          </form>

          <DialogFooter className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              onClick={() => { if (manageUserId) setUserToDelete(manageUserId); }}
              disabled={deleteMutation.isPending}
              className="gap-2 text-destructive-text hover:bg-destructive/10 hover:text-destructive-text sm:mr-auto"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete user
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setManageUserId(null)}>Cancel</Button>
              <Button type="submit" form="edit-user-form" loading={updateMutation.isPending}>Save changes</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateModal} onOpenChange={(open) => {
        if (!open) {
          setShowCreateModal(false);
          setCreateErrors({});
        }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create user</DialogTitle>
          </DialogHeader>

          <form id="create-user-form" onSubmit={handleCreateUser} noValidate className="space-y-4 py-4">
            <Field id="create-user-name" label="Full name" error={createErrors.name} required>
              <Input
                value={createForm.name}
                onChange={e => setCreateForm(p => ({ ...p, name: e.target.value }))}
                placeholder="Full name"
                autoComplete="off"
              />
            </Field>

            <Field id="create-user-email" label="Email address" error={createErrors.email} required>
              <Input
                value={createForm.email}
                onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))}
                placeholder="name@company.com"
                type="email"
                autoComplete="off"
              />
            </Field>

            <Field id="create-user-password" label="Password" error={createErrors.password} hint="At least 8 characters" required>
              <PasswordInput
                value={createForm.password}
                onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))}
                autoComplete="new-password"
              />
            </Field>

            <Field id="create-user-phone" label="Phone number" hint="Optional">
              <Input
                type="tel"
                value={createForm.phone_number}
                onChange={e => setCreateForm(p => ({ ...p, phone_number: e.target.value }))}
                placeholder="Phone number"
              />
            </Field>

            <div className="space-y-2">
              <label className="text-sm font-medium" id="create-user-role-label">Role</label>
              <Select value={createForm.role} onValueChange={v => setCreateForm(p => ({ ...p, role: v }))}>
                <SelectTrigger aria-labelledby="create-user-role-label">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                  <SelectItem value="ANALYZER">Analyzer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Field id="create-user-allocated_credits" label="Allocated credits" error={createErrors.allocated_credits}>
              <Input
                type="number"
                min={0}
                value={createForm.allocated_credits}
                onChange={e => setCreateForm(p => ({ ...p, allocated_credits: Number(e.target.value) }))}
              />
            </Field>
          </form>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowCreateModal(false);
              setCreateErrors({});
            }}>Cancel</Button>
            <Button type="submit" form="create-user-form" loading={createMutation.isPending}>
              Create user
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={() => {
          if (userToDelete) deleteMutation.mutate(userToDelete);
        }}
        title="Delete this user?"
        description="They lose access straight away. This can't be undone."
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={deleteMutation.isPending}
      />
    </Page>
  );
}
