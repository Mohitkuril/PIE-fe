import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { OTPInput } from "@/components/OTPInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/api/auth";

type Step = "login" | "otp";



export default function Login() {
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.auth.login({ email, password });
      setStep("otp");
      toast.info("OTP sent to your device");
    } catch (error: any) {
      toast.error(error.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleOTP = async (otp: string) => {
    setLoading(true);
    try {
      const response = await api.auth.verifyOTP({ email, otp });
      const { access_token, refresh_token, user } = response.data;
      
      login(user, access_token, refresh_token);
      
      const rawRole = user?.role?.toLowerCase() || "";
      const targetPath = rawRole.includes("super") 
        ? "/super-admin" 
        : ["user", "recruiter_user", "viewer", "analyzer"].includes(rawRole)
          ? "/user" 
          : "/admin";
          
      navigate(targetPath);
      toast.success("Welcome back!");
    } catch (error: any) {
      toast.error(error.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm relative">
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
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">
            {step === "login" ? "Login" : "Verify Otp..."}
          </h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            {step === "login" ? "Sign in to your account" : "Enter the 6-digit OTP"}
          </p>

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <Label className="text-xs mb-1 block">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs block">Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="flex justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full gap-2">
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Verifying..." : "Continue"}
              </Button>
            </form>
          ) : (
            <div className="space-y-5">
              <OTPInput onComplete={handleOTP} />
              <button
                onClick={() => setStep("login")}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to login
              </button>
            </div>
          )}
        </div>
        
        {step === "login" && (
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate("/register")}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Don't have an admin account? Register
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
