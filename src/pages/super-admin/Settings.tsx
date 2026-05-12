import { User, Mail, Shield, Building2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const { user } = useAuth();
  
  const initials = user?.name?.substring(0, 2).toUpperCase() || "SA";

  return (
    <div className="p-6 lg:p-10 animate-fade-in max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">Profile Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">Manage your account information and preferences.</p>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {/* Decorative background element */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent pointer-events-none" />
        
        <div className="p-8 relative z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-4">
              <div className="h-28 w-28 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20 ring-4 ring-background border-2 border-primary/20">
                <span className="text-3xl font-bold text-primary-foreground tracking-wider">{initials}</span>
              </div>
              <Badge variant="outline" className="bg-background/50 backdrop-blur-sm px-3 py-1 text-xs uppercase tracking-widest font-semibold border-primary/20 text-primary">
                {user?.role?.replace("_", " ") || "Administrator"}
              </Badge>
            </div>

            {/* Details Section */}
            <div className="flex-1 w-full space-y-6 pt-2">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{user?.name || "Super Admin"}</h2>
                <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
                  <Mail className="h-3.5 w-3.5" />
                  {user?.email || "admin@example.com"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5" /> Full Name
                  </span>
                  <p className="text-sm font-medium text-foreground">{user?.name || "Not provided"}</p>
                </div>
                
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5" /> Account Role
                  </span>
                  <p className="text-sm font-medium text-foreground capitalize">{user?.role?.replace("_", " ") || "Admin"}</p>
                </div>

                {user?.company_id && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" /> Company ID
                    </span>
                    <p className="text-sm font-medium text-foreground">{user.company_id}</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
