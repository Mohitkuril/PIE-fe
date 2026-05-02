import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Send, CheckCircle2, UserCircle } from "lucide-react";

export default function InvitationsPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    designation: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentInvites, setRecentInvites] = useState<{ id: string; email: string; name: string; date: string }[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.name || !formData.phone) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    setTimeout(() => {
      toast.success("Invitation sent successfully!");
      toast.info("Username and password have been mailed to the user.");
      
      const newInvite = {
        id: Math.random().toString(36).substring(7),
        name: formData.name,
        email: formData.email,
        date: new Date().toLocaleDateString(),
      };
      
      setRecentInvites([newInvite, ...recentInvites]);
      setFormData({
        name: "", email: "", phone: "", designation: ""
      });
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="p-6 lg:p-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Invitations</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Invite new users to your team.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 rounded-lg border border-border bg-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Mail className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold text-foreground">Send Invitation</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Enter the user's details below. An email containing their generated username and password will be sent automatically.
          </p>

          <form onSubmit={handleInvite} className="space-y-8">
            {/* Personal Information Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-border pb-2">
                <UserCircle className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-semibold text-foreground">Personal Information</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-foreground">
                    Full Name <span className="text-destructive">*</span>
                  </label>
                  <Input id="name" value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" disabled={isSubmitting} />
                </div>
                
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium text-foreground">
                    Email Address <span className="text-destructive">*</span>
                  </label>
                  <Input id="email" type="email" value={formData.email} onChange={handleChange} placeholder="e.g. john@example.com" disabled={isSubmitting} />
                </div>

                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium text-foreground">
                    Phone Number <span className="text-destructive">*</span>
                  </label>
                  <Input id="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="e.g. +1 234 567 8900" disabled={isSubmitting} />
                  <p className="text-[10px] text-muted-foreground">OTP verification will be required upon login.</p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="designation" className="text-sm font-medium text-foreground">
                    Designation
                  </label>
                  <Input id="designation" value={formData.designation} onChange={handleChange} placeholder="e.g. Talent Acquisition Lead" disabled={isSubmitting} />
                </div>
              </div>
            </div>



            <Button type="submit" className="w-full sm:w-auto min-w-[200px] gap-2" disabled={isSubmitting}>
              {isSubmitting ? (
                <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {isSubmitting ? "Sending..." : "Send Invite"}
            </Button>
          </form>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 h-fit">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Invitations</h2>
          {recentInvites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-3">
                <Mail className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-foreground">No recent invitations</p>
              <p className="text-xs text-muted-foreground mt-1">Invited users will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentInvites.map((invite) => (
                <div key={invite.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/20">
                  <div className="min-w-0 flex-1 mr-3">
                    <p className="text-sm font-medium text-foreground truncate">{invite.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{invite.email}</p>
                  </div>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span className="text-xs text-muted-foreground">{invite.date}</span>
                    <CheckCircle2 className="h-4 w-4 text-success flex-shrink-0" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
