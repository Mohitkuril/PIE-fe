import { Globe, Bell, Lock, Settings as SettingsIcon, Save, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
  const [platformName, setPlatformName] = useState("Plutus Intelligence Engine");
  const [notifications, setNotifications] = useState({ newAdmin: true, billing: true, security: true });

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform configuration</p>
      </div>

      <div className="max-w-xl space-y-4">
        {/* General */}
        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">General</h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Platform Name</label>
              <input
                value={platformName}
                onChange={e => setPlatformName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <button
              onClick={() => toast.success("Settings saved")}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm hover:opacity-90 transition-all"
            >
              <Save className="h-3.5 w-3.5" /> Save
            </button>
          </div>
        </div>

        {/* Notifications */}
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

        {/* Security */}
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

        {/* API */}
        <div className="p-5 rounded-lg bg-card border border-border">
          <div className="flex items-center gap-2 mb-4">
            <SettingsIcon className="h-4 w-4 text-primary" />
            <h3 className="font-semibold text-foreground text-sm">API Configuration</h3>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">API Key</label>
            <div className="flex gap-2">
              <input value="pie_sk_••••••••••••••••" readOnly className="flex-1 px-3.5 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm font-mono opacity-60" />
              <button onClick={() => toast.success("API key copied")} className="px-3 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-xs hover:bg-secondary/80 transition-all">Copy</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
