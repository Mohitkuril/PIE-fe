import { Settings as SettingsIcon, Bell, Lock, Globe } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Platform configuration</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {[
          { icon: Globe, title: "General", desc: "Platform name, branding and defaults" },
          { icon: Bell, title: "Notifications", desc: "Email and push notification preferences" },
          { icon: Lock, title: "Security", desc: "Authentication, 2FA and access controls" },
          { icon: SettingsIcon, title: "API Configuration", desc: "API keys and integration settings" },
        ].map((s) => (
          <div key={s.title} className="p-6 rounded-xl bg-card border border-border hover:border-primary/20 transition-all cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-lg bg-secondary flex items-center justify-center">
                <s.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
