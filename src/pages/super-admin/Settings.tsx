import { Globe, Bell, Lock, Settings as SettingsIcon, Save, Check, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";

export default function SettingsPage() {
  const { user } = useAuth();
  const [platformName, setPlatformName] = useState("Plutus Intelligence Engine");
  const [notifications, setNotifications] = useState({ newAdmin: true, billing: true, security: true });

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform configuration</p>
      </div>

      <div className="max-w-xl space-y-4">
        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <User className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">Account Details</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs mb-1 block text-muted-foreground">Name</Label>
              <p className="text-sm font-medium">{user?.name || "-"}</p>
            </div>
            <div>
              <Label className="text-xs mb-1 block text-muted-foreground">Email</Label>
              <p className="text-sm font-medium">{user?.email || "-"}</p>
            </div>
            <div>
              <Label className="text-xs mb-1 block text-muted-foreground">Role</Label>
              <p className="text-sm font-medium capitalize">{user?.role?.replace("_", " ") || "-"}</p>
            </div>
            {user?.company_id && (
              <div>
                <Label className="text-xs mb-1 block text-muted-foreground">Company ID</Label>
                <p className="text-sm font-medium">{user.company_id}</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">General</h3>
          </div>
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1 block">Platform Name</Label>
              <Input value={platformName} onChange={e => setPlatformName(e.target.value)} />
            </div>
            <Button onClick={() => toast.success("Settings saved")} size="sm" className="gap-2">
              <Save className="h-3.5 w-3.5" /> Save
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
              { key: "newAdmin" as const, label: "New admin registrations" },
              { key: "billing" as const, label: "Billing alerts" },
              { key: "security" as const, label: "Security events" },
            ].map(item => (
              <div key={item.key} className="flex items-center justify-between py-1">
                <span className="text-sm text-foreground">{item.label}</span>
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
          <div className="flex items-center justify-between py-1">
            <div>
              <p className="text-sm text-foreground">Two-Factor Authentication</p>
              <p className="text-xs text-muted-foreground">Required for all super admin logins</p>
            </div>
            <span className="text-xs text-success font-medium flex items-center gap-1"><Check className="h-3 w-3" /> Enforced</span>
          </div>
        </div>

        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <SettingsIcon className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">API Configuration</h3>
          </div>
          <div>
            <Label className="text-xs mb-1 block">API Key</Label>
            <div className="flex gap-2">
              <Input value="pie_sk_••••••••••••••••" readOnly className="flex-1 font-mono opacity-60" />
              <Button variant="outline" size="sm" onClick={() => toast.success("API key copied")}>Copy</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
