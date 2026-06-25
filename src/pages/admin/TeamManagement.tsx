import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, UserCheck, UserX, Wallet, MoreVertical, Loader2, Eye, EyeOff, Trash2 } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";

export default function TeamManagementPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [manageUserId, setManageUserId] = useState<number | null>(null);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "",
    allocated_credits: 0
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "VIEWER",
    allocated_credits: 0,
    phone_number: ""
  });

  const { data: dashboardData, isLoading: isLoadingDashboard } = useQuery({
    queryKey: ["team-dashboard"],
    queryFn: () => adminApi.getTeamDashboard(),
  });

  const dashboard = dashboardData?.data || {};
  const summary = dashboard.summary || {};
  const teamUsers = dashboard.users || [];

  const updateMutation = useMutation({
    mutationFn: (data: { id: number; payload: any }) => adminApi.updateUser(data.id, data.payload),
    onSuccess: () => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setManageUserId(null);
    },
    onError: (err: any) => toast.error(err.message || "Failed to update user"),
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createUser(payload),
    onSuccess: () => {
      toast.success("User created successfully!");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setShowCreateModal(false);
      setShowPassword(false);
      setCreateForm({
        name: "",
        email: "",
        password: "",
        role: "VIEWER",
        allocated_credits: 0,
        phone_number: ""
      });
    },
    onError: (err: any) => toast.error(err.message || "Failed to create user"),
  });

  const handleCreateUser = () => {
    if (!createForm.name.trim()) {
      toast.error("Please enter a name");
      return;
    }
    if (!createForm.email.trim()) {
      toast.error("Please enter an email");
      return;
    }
    if (!createForm.password.trim()) {
      toast.error("Please enter a password");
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
    onError: (err: any) => toast.error(err.message || "Failed to activate user"),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: number) => adminApi.deactivateUser(id),
    onSuccess: () => {
      toast.success("User deactivated");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
    },
    onError: (err: any) => toast.error(err.message || "Failed to deactivate user"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminApi.deleteUser(id),
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["team-dashboard"] });
      setManageUserId(null);
      setUserToDelete(null);
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete user"),
  });

  const toggleStatus = (user: any) => {
    // Determine active status: usually `is_active` or checking `status` string
    const isActive = user.is_active ?? (user.status?.toLowerCase() !== "inactive");
    
    if (isActive) {
      deactivateMutation.mutate(user.id);
    } else {
      activateMutation.mutate(user.id);
    }
  };

  const openManageModal = (user: any) => {
    setEditForm({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "VIEWER",
      allocated_credits: user.allocated_credits || user.credits || 0
    });
    setManageUserId(user.id);
  };

  const handleUpdateUser = () => {
    if (!manageUserId) return;
    updateMutation.mutate({
      id: manageUserId,
      payload: {
        ...editForm,
        allocated_credits: Number(editForm.allocated_credits)
      }
    });
  };

  const canManageTeam = user?.role?.toLowerCase() === "admin";
  const maxUsers = 50; // Increased limit or handled dynamically
  const remainingSlots = maxUsers - teamUsers.length;

  const creditUsageList = dashboard.credit_usage || [];
  const chartData = creditUsageList.map((item: any, idx: number) => {
    const colors = ["#2563eb", "#16a34a", "#d97706", "#db2777", "#7c3aed"];
    return {
      label: item.name || `User ${item.user_id}`,
      value: Number(item.credits_used) || 0,
      nodeColor: colors[idx % colors.length]
    };
  });

  const totalUsersCount = summary.total_users ?? teamUsers.length;
  const activeUsers = summary.active_users ?? teamUsers.filter((member: any) => member.is_active ?? member.status?.toLowerCase() !== "inactive").length;
  const blockedUsers = summary.inactive_users ?? (totalUsersCount - activeUsers);
  const totalAssignedCredits = summary.total_assigned_credits ?? teamUsers.reduce((sum: number, member: any) => sum + (Number(member.allocated_credits) || Number(member.credits) || 0), 0);

  const isPendingMutations = updateMutation.isPending || activateMutation.isPending || deactivateMutation.isPending || createMutation.isPending;
  const isLoading = isLoadingDashboard;

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage user access, permissions, and team health</p>
        </div>
        {canManageTeam && (
          <Button 
            onClick={() => setShowCreateModal(true)} 
            className="font-semibold shadow-md bg-primary hover:bg-primary/95 text-primary-foreground"
          >
            Create User
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4 w-full">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <Users className="h-4 w-4 text-primary" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">
            {isLoading ? "..." : totalUsersCount}
          </p>
          <p className="text-xs text-muted-foreground">Team users</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <UserCheck className="h-4 w-4 text-success" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">
            {isLoading ? "..." : activeUsers}
          </p>
          <p className="text-xs text-muted-foreground">Active users</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <UserX className="h-4 w-4 text-destructive" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">
            {isLoading ? "..." : blockedUsers}
          </p>
          <p className="text-xs text-muted-foreground">Blocked / Inactive</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <Wallet className="h-4 w-4 text-primary" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">
            {isLoading ? "..." : totalAssignedCredits}
          </p>
          <p className="text-xs text-muted-foreground">Assigned credits</p>
        </div>
      </div>

      <div className="space-y-4 w-full">
        <div className="p-5 rounded-lg bg-card border border-border hidden md:block">
          <h3 className="font-semibold text-foreground text-sm mb-3">Team Credit Usage Overview</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ stroke: "hsl(var(--primary))", strokeDasharray: "4 4" }}
                  formatter={(value: number) => [value, "Credits Used"]}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary) / 0.2)"
                  strokeWidth={3}
                  dot={({ cx, cy, payload }) => (
                    <circle cx={cx} cy={cy} r={6} fill={payload?.nodeColor || "hsl(var(--primary))"} stroke="white" strokeWidth={2} />
                  )}
                  activeDot={({ cx, cy, payload }) => (
                    <circle cx={cx} cy={cy} r={8} fill={payload?.nodeColor || "hsl(var(--primary))"} stroke="white" strokeWidth={2} />
                  )}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <h3 className="font-semibold text-foreground text-sm mb-4">User Access Management</h3>
          
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center">
              <Loader2 className="h-8 w-8 text-primary animate-spin mb-4" />
              <p className="text-sm text-muted-foreground">Loading users...</p>
            </div>
          ) : teamUsers.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-muted-foreground">No team members found.</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-x-auto">
              <table className="w-full min-w-[760px] table-fixed">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="w-1/4 text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">User</th>
                    <th className="w-[15%] text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                    <th className="w-[15%] text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Role</th>
                    <th className="w-[15%] text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Credits</th>
                    <th className="w-1/4 text-left px-4 py-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teamUsers.map((member: any) => {
                    const isActive = member.is_active ?? (member.status?.toLowerCase() !== "inactive");
                    return (
                      <tr key={member.id} className={`border-b border-border last:border-0 hover:bg-primary/5 even:bg-muted/20 transition-colors ${!isActive ? 'opacity-70' : ''}`}>
                        <td className="px-4 py-3">
                          <p className="text-sm font-semibold text-foreground truncate">{member.name || "N/A"}</p>
                          <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={!isActive ? "destructive" : "secondary"} className="shadow-sm">
                            {!isActive ? "Deactivated" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="font-medium">
                            {member.role || "VIEWER"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-foreground tabular-nums">
                          {member.allocated_credits || member.credits || 0}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={isActive}
                                onCheckedChange={() => toggleStatus(member)}
                                disabled={isPendingMutations}
                              />
                              <span className="text-xs text-muted-foreground w-12">{isActive ? "Active" : "Blocked"}</span>
                            </div>
                            <button
                              onClick={() => openManageModal(member)}
                              className="h-8 w-8 rounded-md border border-border inline-flex items-center justify-center bg-card hover:bg-secondary transition-colors ml-auto shadow-sm"
                              aria-label={`Manage ${member.name}`}
                            >
                              <MoreVertical className="h-4 w-4 text-foreground" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!manageUserId} onOpenChange={(open) => !open && setManageUserId(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input 
                value={editForm.name} 
                onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input 
                value={editForm.email} 
                onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                placeholder="user@example.com"
                type="email"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select value={editForm.role} onValueChange={v => setEditForm(p => ({ ...p, role: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                  <SelectItem value="ANALYZER">Analyzer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Allocated Credits</label>
              <Input 
                type="number" 
                min={0}
                value={editForm.allocated_credits} 
                onChange={e => setEditForm(p => ({ ...p, allocated_credits: Number(e.target.value) }))}
              />
            </div>
          </div>

          <DialogFooter className="flex items-center justify-between sm:justify-between w-full mt-4">
            <Button 
              variant="destructive" 
              onClick={() => {
                if (manageUserId) setUserToDelete(manageUserId);
              }}
              disabled={deleteMutation.isPending}
              className="mr-auto"
            >
              {deleteMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Delete User
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setManageUserId(null)}>Cancel</Button>
              <Button onClick={handleUpdateUser} disabled={updateMutation.isPending}>
                {updateMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCreateModal} onOpenChange={(open) => {
        if (!open) {
          setShowCreateModal(false);
          setShowPassword(false);
        }
      }}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create User</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input 
                value={createForm.name} 
                onChange={e => setCreateForm(p => ({ ...p, name: e.target.value }))}
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <Input 
                value={createForm.email} 
                onChange={e => setCreateForm(p => ({ ...p, email: e.target.value }))}
                placeholder="user@example.com"
                type="email"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <div className="relative">
                <Input 
                  value={createForm.password} 
                  onChange={e => setCreateForm(p => ({ ...p, password: e.target.value }))}
                  placeholder="••••••••"
                  type={showPassword ? "text" : "password"}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Phone Number</label>
              <Input 
                value={createForm.phone_number} 
                onChange={e => setCreateForm(p => ({ ...p, phone_number: e.target.value }))}
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select value={createForm.role} onValueChange={v => setCreateForm(p => ({ ...p, role: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                  <SelectItem value="ANALYZER">Analyzer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Allocated Credits</label>
              <Input 
                type="number" 
                min={0}
                value={createForm.allocated_credits} 
                onChange={e => setCreateForm(p => ({ ...p, allocated_credits: Number(e.target.value) }))}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowCreateModal(false);
              setShowPassword(false);
            }}>Cancel</Button>
            <Button onClick={handleCreateUser} disabled={createMutation.isPending}>
              {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create User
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
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone and will immediately revoke their access."
        confirmText="Delete"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
