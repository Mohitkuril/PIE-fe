import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Register() {
  const [formData, setFormData] = useState({
    admin_name: "",
    email: "",
    phone_number: "",
    company_name: "",
    industry: "",
    company_size: "",
    city: "",
    country: "",
    website: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.auth.register(formData);
      if (response.success) {
        toast.success(response.message || "Registration successful");
        navigate("/login");
      } else {
        toast.error(response.message || "Registration failed");
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred during registration");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 py-12">
      <div className="w-full max-w-xl relative">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </button>

        <div className="bg-card rounded-xl border border-border p-7 shadow-sm animate-scale-in">
          <div className="flex items-center justify-center mb-5">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">Admin Registration</h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            Create an admin account to manage your organization
          </p>

          <form onSubmit={handleRegister} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs">Admin Name</Label>
              <Input name="admin_name" value={formData.admin_name} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Password</Label>
              <Input type="password" name="password" value={formData.password} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Phone Number</Label>
              <Input name="phone_number" value={formData.phone_number} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Company Name</Label>
              <Input name="company_name" value={formData.company_name} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Industry</Label>
              <Input name="industry" value={formData.industry} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Company Size</Label>
              <Input name="company_size" value={formData.company_size} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Website</Label>
              <Input name="website" type="url" value={formData.website} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">City</Label>
              <Input name="city" value={formData.city} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Country</Label>
              <Input name="country" value={formData.country} onChange={handleChange} required />
            </div>
            
            <div className="col-span-1 sm:col-span-2 mt-4">
              <Button type="submit" disabled={loading} className="w-full gap-2">
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Registering..." : "Register"}
              </Button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/login")}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Already have an account? Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
