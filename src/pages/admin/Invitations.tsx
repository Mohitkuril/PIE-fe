import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Send, UserCircle, Loader2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";

export default function InvitationsPage() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    email: "",
    role: "VIEWER"
  });

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) => adminApi.inviteUser(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Invitation sent successfully!");
      toast.info("An email has been dispatched to the user.");
      setFormData({ email: "", role: "VIEWER" });
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to send invitation.");
    }
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Please enter an email address.");
      return;
    }

    inviteMutation.mutate(formData);
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in max-w-3xl mx-auto">
      <div className="mb-6 text-center sm:text-left">
        <h1 className="text-2xl font-bold text-foreground">Invitations</h1>
        <p className="text-sm text-muted-foreground mt-1">Invite new users to your team and assign their roles.</p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-4 border-b border-border pb-4">
          <Mail className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Send Invitation</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-8">
          Enter the user's email address and assign them a role. An email containing their generated credentials will be sent automatically.
        </p>

        <form onSubmit={handleInvite} className="space-y-6 max-w-lg">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-semibold text-foreground">
                Email Address <span className="text-destructive">*</span>
              </label>
              <Input 
                id="email" 
                type="email" 
                value={formData.email} 
                onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} 
                placeholder="e.g. alex@example.com" 
                disabled={inviteMutation.isPending} 
                className="h-10 bg-background"
              />
            </div>
            
            <div className="space-y-1.5">
              <label htmlFor="role" className="text-sm font-semibold text-foreground">
                User Role <span className="text-destructive">*</span>
              </label>
              <Select 
                disabled={inviteMutation.isPending}
                value={formData.role} 
                onValueChange={(val) => setFormData(p => ({ ...p, role: val }))}
              >
                <SelectTrigger className="h-10 bg-background">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="VIEWER">Viewer</SelectItem>
                  <SelectItem value="ANALYZER">Analyzer</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1.5">
                {formData.role === "VIEWER" && "Can view data and reports but cannot make changes."}
                {formData.role === "ANALYZER" && "Can run intelligence analysis and view candidates."}
                {formData.role === "ADMIN" && "Has full access to modify jobs, users, and platform settings."}
              </p>
            </div>
          </div>

          <Button type="submit" className="w-full sm:w-auto min-w-[200px] gap-2 h-10" disabled={inviteMutation.isPending}>
            {inviteMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            {inviteMutation.isPending ? "Sending Invite..." : "Send Invite"}
          </Button>
        </form>
      </div>
    </div>
  );
}
