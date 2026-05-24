import { useState } from "react";
import { User, Mail, Shield, Building2, Save, Loader2, PencilLine, Check, X, Phone, Globe, MapPin, Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api/auth";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user } = useAuth();

  const adminName = user?.admin_name || user?.company_details?.admin_name;
  const companyName = user?.company_name || user?.company_details?.name;
  const industry = user?.industry || user?.company_details?.industry;
  const city = user?.city || user?.company_details?.city;
  const country = user?.country || user?.company_details?.country;
  const website = user?.website || user?.company_details?.website;
  
  const [name, setName] = useState(user?.name || "");
  const [isEditingName, setIsEditingName] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (data: { name: string }) => api.auth.updateMe(data),
    onSuccess: () => {
      toast.success("Profile updated successfully");
      setIsEditingName(false);
      // Let the app know context state might be slightly stale, but it's fine for simple display.
      // Next time they login or refresh it will sync.
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update profile");
    }
  });

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    updateMutation.mutate({ name });
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setIsEditingName(false);
  };

  const role = user?.role?.toLowerCase() || "";
  const isEditableRole = role === "admin" || role === "user";
  const initials = ((isEditingName ? user?.name : name) || user?.name || "SA").substring(0, 2).toUpperCase();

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
                {user?.originalRole || user?.role?.replace("_", " ") || "Administrator"}
              </Badge>
            </div>

            {/* Details Section */}
            <div className="flex-1 w-full space-y-6 pt-2">
              <div>
                {isEditableRole ? (
                  <div className="flex items-center min-h-[40px] group">
                    {isEditingName ? (
                      <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
                        <Input 
                          value={name} 
                          onChange={(e) => setName(e.target.value)} 
                          className="h-10 text-xl font-bold w-[250px] bg-background focus-visible:ring-1"
                          placeholder="Enter your name"
                          autoFocus
                          disabled={updateMutation.isPending}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSave();
                            if (e.key === "Escape") handleCancel();
                          }}
                        />
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-9 w-9 bg-success/10 text-success hover:bg-success/20 hover:text-success shadow-sm"
                          onClick={handleSave}
                          disabled={updateMutation.isPending || !name.trim() || name === user?.name}
                        >
                          {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-5 w-5" />}
                        </Button>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-9 w-9 text-muted-foreground hover:bg-muted hover:text-foreground"
                          onClick={handleCancel}
                          disabled={updateMutation.isPending}
                        >
                          <X className="h-5 w-5" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-foreground tracking-tight">{user?.name || "User"}</h2>
                        <button 
                          onClick={() => setIsEditingName(true)}
                          className="text-muted-foreground hover:text-primary hover:bg-secondary transition-colors p-1.5 rounded-md"
                          title="Edit Name"
                        >
                          <PencilLine className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <h2 className="text-2xl font-bold text-foreground tracking-tight">{user?.name || "User"}</h2>
                )}
                
                <p className="text-muted-foreground text-sm flex items-center gap-1.5 mt-1">
                  <Mail className="h-3.5 w-3.5" />
                  {user?.email || "user@example.com"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-border/50">
                {adminName && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" /> Admin Name
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-foreground">{adminName}</p>
                    </div>
                  </div>
                )}

                {companyName && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" /> Company Name
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-foreground">{companyName}</p>
                    </div>
                  </div>
                )}

                {user?.phone_number && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5" /> Phone Number
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-foreground">{user.phone_number}</p>
                    </div>
                  </div>
                )}

                {industry && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5" /> Industry
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-foreground">{industry}</p>
                    </div>
                  </div>
                )}

                {(city || country) && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" /> Location
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-foreground">
                        {[city, country].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                )}

                {website && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5" /> Website
                    </span>
                    <div className="flex items-center min-h-[36px]">
                      <p className="text-sm font-medium text-primary hover:underline">
                        <a href={website.startsWith("http") ? website : `http://${website}`} target="_blank" rel="noopener noreferrer">
                          {website}
                        </a>
                      </p>
                    </div>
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
