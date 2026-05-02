import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PencilLine, Users, UserCheck, UserX, Wallet, MoreVertical, Trash2 } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function TeamManagementPage() {
  const { user } = useAuth();
  const [teamUsers, setTeamUsers] = useState([
    { id: "u-1", name: "Ananya Shah", email: "ananya@techcorp.com", blocked: false, canWrite: true, credits: 65 },
    { id: "u-2", name: "Rahul Mehta", email: "rahul@techcorp.com", blocked: false, canWrite: true, credits: 40 },
    { id: "u-3", name: "Neha Kapoor", email: "neha@techcorp.com", blocked: true, canWrite: false, credits: 22 },
  ]);
  const [manageUserId, setManageUserId] = useState<string | null>(null);
  const [modalCredits, setModalCredits] = useState("");

  const canManageTeam = user?.role === "admin";
  const maxUsers = 5;
  const remainingSlots = maxUsers - teamUsers.length;

  const teamPerformance = [
    { label: "User A", value: 74, nodeColor: "#2563eb" },
    { label: "User B", value: 79, nodeColor: "#16a34a" },
    { label: "User C", value: 69, nodeColor: "#d97706" },
  ];

  const activeUsers = teamUsers.filter((member) => !member.blocked).length;
  const blockedUsers = teamUsers.filter((member) => member.blocked).length;
  const totalAssignedCredits = teamUsers.reduce((sum, member) => sum + member.credits, 0);

  const toggleBlocked = (id: string) => {
    setTeamUsers((prev) =>
      prev.map((member) => (member.id === id ? { ...member, blocked: !member.blocked } : member)),
    );
    toast.success("User status updated");
  };

  const toggleWriteAccess = (id: string) => {
    setTeamUsers((prev) =>
      prev.map((member) => (member.id === id ? { ...member, canWrite: !member.canWrite } : member)),
    );
    toast.success("Write access updated");
  };

  const assignCreditToUser = (id: string, rawValue: string) => {
    const value = Number(rawValue || "0");
    if (value <= 0) {
      toast.error("Enter a valid credit amount");
      return;
    }

    setTeamUsers((prev) =>
      prev.map((member) => (member.id === id ? { ...member, credits: member.credits + value } : member)),
    );
    toast.success(`${value} credits assigned`);
  };

  const deleteUser = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete ${name}?`)) {
      setTeamUsers((prev) => prev.filter((member) => member.id !== id));
      toast.success("User deleted successfully");
      if (manageUserId === id) {
        setManageUserId(null);
      }
    }
  };

  const selectedMember = teamUsers.find((member) => member.id === manageUserId) || null;

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Team Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage user access, permissions, and team health</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4 w-full">
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">/ {maxUsers} max</span>
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">{teamUsers.length}</p>
          <p className="text-xs text-muted-foreground">Team users</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <UserCheck className="h-4 w-4 text-success" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">{activeUsers}</p>
          <p className="text-xs text-muted-foreground">Active users</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <UserX className="h-4 w-4 text-destructive" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">{blockedUsers}</p>
          <p className="text-xs text-muted-foreground">Blocked users</p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <Wallet className="h-4 w-4 text-primary" />
          </div>
          <p className="text-xl font-semibold text-foreground mt-2">{totalAssignedCredits}</p>
          <p className="text-xs text-muted-foreground">Assigned credits</p>
        </div>
      </div>

      <div className="space-y-4 w-full">
        <div className="p-5 rounded-lg bg-card border border-border">
          <h3 className="font-semibold text-foreground text-sm mb-3">Team Performance Overview</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={teamPerformance} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ stroke: "hsl(var(--primary))", strokeDasharray: "4 4" }}
                  formatter={(value: number) => [`${value}%`, "Performance"]}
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
          <h3 className="font-semibold text-foreground text-sm mb-1">User Access Management</h3>
          {canManageTeam ? (
            <>
              <div className="flex items-center justify-between gap-2 mb-4">
                <p className="text-xs text-muted-foreground">
                  Max 5 users under each admin. Remaining slots: {remainingSlots}
                </p>
                <Badge variant={remainingSlots === 0 ? "destructive" : "secondary"}>
                  {remainingSlots === 0 ? "Limit reached" : `${remainingSlots} slots available`}
                </Badge>
              </div>
              <div className="rounded-lg border border-border overflow-x-auto">
                <table className="w-full min-w-[760px] table-fixed">
                  <thead>
                    <tr className="border-b border-border bg-secondary/30">
                      <th className="w-1/5 text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">User</th>
                      <th className="w-1/5 text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Status</th>
                      <th className="w-1/5 text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Access</th>
                      <th className="w-1/5 text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Credits</th>
                      <th className="w-1/5 text-left px-4 py-2.5 text-[11px] font-semibold text-muted-foreground uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamUsers.map((member) => (
                      <tr key={member.id} className="border-b border-border last:border-0 hover:bg-primary/5 even:bg-muted/20 transition-colors">
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-foreground">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={member.blocked ? "destructive" : "secondary"}>
                            {member.blocked ? "Blocked" : "Active"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={member.canWrite ? "secondary" : "outline"}>
                            {member.canWrite ? "Write enabled" : "Read only"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold text-foreground tabular-nums">{member.credits}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={member.blocked}
                              onCheckedChange={() => toggleBlocked(member.id)}
                            />
                            <button
                              onClick={() => {
                                setManageUserId(member.id);
                                setModalCredits("");
                              }}
                              className="h-8 w-8 rounded-md border border-border inline-flex items-center justify-center hover:bg-secondary transition-colors"
                              aria-label={`Manage ${member.name}`}
                            >
                              <MoreVertical className="h-4 w-4 text-muted-foreground" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Dialog open={!!selectedMember} onOpenChange={(open) => !open && setManageUserId(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Manage User Access</DialogTitle>
                  </DialogHeader>
                  {selectedMember && (
                    <div className="space-y-4">
                      <div className="rounded-md border border-border p-3">
                        <p className="text-sm font-medium text-foreground">{selectedMember.name}</p>
                        <p className="text-xs text-muted-foreground">{selectedMember.email}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant={selectedMember.blocked ? "destructive" : "secondary"}>
                            {selectedMember.blocked ? "Blocked" : "Active"}
                          </Badge>
                          <Badge variant={selectedMember.canWrite ? "secondary" : "outline"}>
                            {selectedMember.canWrite ? "Write enabled" : "Read only"}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">Assign credits</p>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={1}
                            value={modalCredits}
                            onChange={(e) => setModalCredits(e.target.value)}
                            placeholder="e.g. 10"
                            className="h-9"
                            disabled={selectedMember.blocked}
                          />
                          <Button
                            disabled={selectedMember.blocked}
                            onClick={() => {
                              assignCreditToUser(selectedMember.id, modalCredits);
                              setModalCredits("");
                            }}
                          >
                            Assign Credits
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-2 border-t border-border mt-4">
                        <Button
                          variant="outline"
                          disabled={selectedMember.blocked}
                          onClick={() => toggleWriteAccess(selectedMember.id)}
                          className="gap-1.5 flex-1 sm:flex-none"
                        >
                          <PencilLine className="h-3.5 w-3.5" />
                          {selectedMember.canWrite ? "Revoke Write Access" : "Give Write Access"}
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => deleteUser(selectedMember.id, selectedMember.name)}
                          className="gap-1.5 flex-1 sm:flex-none"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete User
                        </Button>
                      </div>
                    </div>
                  )}
                </DialogContent>
              </Dialog>
            </>
          ) : (
            <p className="text-xs text-muted-foreground mt-2">Your admin controls access and write permissions.</p>
          )}
        </div>
      </div>
    </div>
  );
}
