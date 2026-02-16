import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, DEMO_USERS, DEFAULT_OTP } from "@/contexts/AuthContext";
import { DemoCredentials } from "@/components/DemoCredentials";
import { OTPInput } from "@/components/OTPInput";
import { Shield, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Step = "login" | "otp";

export default function SuperAdminLogin() {
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const demo = DEMO_USERS.super_admin;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email !== demo.email || password !== demo.password) {
      toast.error("Invalid credentials");
      return;
    }
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); }, 800);
  };

  const handleOTP = (otp: string) => {
    if (otp !== DEFAULT_OTP) {
      toast.error("Invalid OTP");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      login(email, "super_admin");
      navigate("/super-admin");
      toast.success("Welcome back, Super Admin!");
    }, 500);
  };

  const autoFill = () => {
    setEmail(demo.email);
    setPassword(demo.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-primary/3 blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="bg-card rounded-2xl border border-border p-8 shadow-card animate-scale-in">
          <div className="flex items-center justify-center mb-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-gold flex items-center justify-center shadow-gold">
              <Shield className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-1">Super Admin</h1>
          <p className="text-muted-foreground text-center text-sm mb-8">
            {step === "login" ? "Sign in to manage the platform" : "Enter the OTP sent to your device"}
          </p>

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground 
                             placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Enter email"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-secondary border border-border text-foreground 
                             placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="Enter password"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-gradient-gold text-primary-foreground font-semibold 
                           hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {loading ? "Verifying..." : "Continue"}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <OTPInput onComplete={handleOTP} />
              <button
                onClick={() => setStep("login")}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to login
              </button>
            </div>
          )}
        </div>

        <div className="mt-6">
          <DemoCredentials email={demo.email} password={demo.password} onFill={autoFill} />
        </div>
      </div>
    </div>
  );
}
