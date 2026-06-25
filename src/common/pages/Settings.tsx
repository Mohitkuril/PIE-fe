import { useState } from "react";
import { User, Users, Mail, Shield, Building2, Save, Loader2, PencilLine, Check, X, Phone, Globe, MapPin, Briefcase } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/auth";
import { adminApi } from "@/api/admin";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, login } = useAuth();
  const queryClient = useQueryClient();

  const adminName = user?.admin_name || user?.company_details?.admin_name || "";
  const companyName = user?.company_name || user?.company_details?.name || "";
  const industry = user?.industry || user?.company_details?.industry || "";
  const city = user?.city || user?.company_details?.city || "";
  const country = user?.country || user?.company_details?.country || "";
  const website = user?.website || user?.company_details?.website || "";
  const companySize = user?.company_size || user?.company_details?.company_size || "";
  const designation = user?.designation || "";
  
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || "",
    admin_name: adminName,
    company_name: companyName,
    email: user?.email || "",
    role: user?.role || "",
    allocated_credits: user?.allocated_credits || user?.credits || 0,
    phone_number: user?.phone_number || "",
    industry: industry,
    company_size: companySize,
    city: city,
    country: country,
    website: website,
    designation: designation
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => adminApi.updateUser(user?.id, data),
    onSuccess: (data) => {
      toast.success("Profile updated successfully");
      setIsEditing(false);
      
      // Update local storage and context if backend returns the new user
      if (data?.data) {
        const token = localStorage.getItem("pie_token");
        if (token) {
          login(token, data.data);
        }
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update profile");
    }
  });

  const handleSave = () => {
    if (!editForm.name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    updateMutation.mutate(editForm);
  };

  const handleCancel = () => {
    setEditForm({
      name: user?.name || "",
      admin_name: adminName,
      company_name: companyName,
      email: user?.email || "",
      role: user?.role || "",
      allocated_credits: user?.allocated_credits || user?.credits || 0,
      phone_number: user?.phone_number || "",
      industry: industry,
      company_size: companySize,
      city: city,
      country: country,
      website: website,
      designation: designation
    });
    setIsEditing(false);
  };

  const role = user?.role?.toLowerCase() || "";
  const initials = ((isEditing ? editForm.name : user?.name) || "SA").substring(0, 2).toUpperCase();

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
              <div className="flex items-start justify-between">
                {isEditing ? (
                  <div className="w-full space-y-4 animate-in fade-in slide-in-from-left-2 duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Name</label>
                        <Input 
                          value={editForm.name} 
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} 
                          placeholder="Name"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Admin Name</label>
                        <Input 
                          value={editForm.admin_name} 
                          onChange={(e) => setEditForm({ ...editForm, admin_name: e.target.value })} 
                          placeholder="Admin Name"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Company Name</label>
                        <Input 
                          value={editForm.company_name} 
                          onChange={(e) => setEditForm({ ...editForm, company_name: e.target.value })} 
                          placeholder="Company Name"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Email Address</label>
                        <Input 
                          value={editForm.email} 
                          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} 
                          placeholder="Email"
                          type="email"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Phone Number</label>
                        <Input 
                          value={editForm.phone_number} 
                          onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })} 
                          placeholder="Phone Number"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Designation</label>
                        <Input 
                          value={editForm.designation} 
                          onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })} 
                          placeholder="Designation"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Industry</label>
                        <Input 
                          value={editForm.industry} 
                          onChange={(e) => setEditForm({ ...editForm, industry: e.target.value })} 
                          placeholder="Industry"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Company Size</label>
                        <Input 
                          value={editForm.company_size} 
                          onChange={(e) => setEditForm({ ...editForm, company_size: e.target.value })} 
                          placeholder="Company Size"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">City</label>
                        <Input 
                          value={editForm.city} 
                          onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} 
                          placeholder="City"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Country</label>
                        <Input 
                          value={editForm.country} 
                          onChange={(e) => setEditForm({ ...editForm, country: e.target.value })} 
                          placeholder="Country"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                      <div className="space-y-2 sm:col-span-2">
                        <label className="text-sm font-medium">Website</label>
                        <Input 
                          value={editForm.website} 
                          onChange={(e) => setEditForm({ ...editForm, website: e.target.value })} 
                          placeholder="Website"
                          disabled={updateMutation.isPending}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                      <Button 
                        className="gap-2"
                        onClick={handleSave}
                        disabled={updateMutation.isPending}
                      >
                        {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Save Changes
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={handleCancel}
                        disabled={updateMutation.isPending}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <h2 className="text-2xl font-bold text-foreground tracking-tight">{user?.name || "User"}</h2>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setIsEditing(true)}
                        className="gap-2 shadow-sm"
                      >
                        <PencilLine className="h-4 w-4" />
                        Edit Profile
                      </Button>
                    </div>
                    <p className="text-muted-foreground text-sm flex items-center gap-1.5 mb-6">
                      <Mail className="h-3.5 w-3.5" />
                      {user?.email || "user@example.com"}
                    </p>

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
                      
                      {companySize && (
                        <div className="space-y-2">
                          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5" /> Company Size
                          </span>
                          <div className="flex items-center min-h-[36px]">
                            <p className="text-sm font-medium text-foreground">{companySize}</p>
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
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
