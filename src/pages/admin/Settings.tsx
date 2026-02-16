import { Settings as SettingsIcon, User, Bell, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminSettings() {
  const { user } = useAuth();

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Account and preferences</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* Profile */}
        <div className="p-6 rounded-xl bg-card border border-border">
          <div className="flex items-center gap-3 mb-6">
            <User className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Profile</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Name</label>
              <input
                defaultValue={user?.name}
                className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Email</label>
              <input
                defaultValue={user?.email}
                className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
                readOnly
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-1.5 block">Company</label>
              <input
                defaultValue={user?.company}
                className="w-full px-4 py-2.5 rounded-lg bg-secondary border border-border text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm transition-all"
              />
            </div>
          </div>
        </div>

        {[
          { icon: Bell, title: "Notifications", desc: "Manage notification preferences" },
          { icon: Lock, title: "Security", desc: "Password and 2FA settings" },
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
