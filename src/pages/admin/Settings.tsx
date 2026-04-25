import { User, Bell, Lock, Save, Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminSettings() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [company, setCompany] = useState(user?.company || "");
  const [notifications, setNotifications] = useState({ email: true, analysis: true, reports: false });

  const canManageTeam = user?.role === "admin";

  const handleSave = () => {
    toast.success("Settings saved successfully");
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Account and preferences</p>
      </div>

      <div className="max-w-xl space-y-4">
        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Profile</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block">Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Email</Label>
              <Input defaultValue={user?.email} readOnly className="opacity-60" />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Company</Label>
              <Input value={company} onChange={e => setCompany(e.target.value)} />
            </div>
            <Button onClick={handleSave} size="sm" className="gap-2">
              <Save className="h-3.5 w-3.5" /> Save Changes
            </Button>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Bell className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Notifications</h3>
          </div>
          <div className="space-y-3">
            {[
              { key: "email" as const, label: "Email notifications", desc: "Receive updates via email" },
              { key: "analysis" as const, label: "Analysis complete", desc: "Notify when CV analysis finishes" },
              { key: "reports" as const, label: "Weekly reports", desc: "Receive weekly hiring insights" },
            ].map(item => (
              <div key={item.key} className="flex items-center justify-between py-1">
                <div>
                  <p className="text-sm text-foreground">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  checked={notifications[item.key]}
                  onCheckedChange={(checked) => {
                    setNotifications(p => ({ ...p, [item.key]: checked }));
                    toast.success(`${item.label} ${checked ? "enabled" : "disabled"}`);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Security</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-1">
              <div>
                <p className="text-sm text-foreground">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">OTP verification enabled</p>
              </div>
              <span className="text-xs text-success font-medium flex items-center gap-1"><Check className="h-3 w-3" /> Active</span>
            </div>
            <button
              onClick={() => toast.info("Password change will be available with backend integration")}
              className="text-sm text-primary hover:underline"
            >
              Change Password
            </button>
          </div>
        </div>

        {canManageTeam && (
          <Button variant="outline" onClick={() => toast.info("Open Team Management from sidebar for grouped controls")}>
            Open Team Management
          </Button>
        )}
      </div>
    </div>
  );
}
