import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, DEMO_USERS, DEFAULT_OTP } from "@/contexts/AuthContext";
import { DemoCredentials } from "@/components/DemoCredentials";
import { OTPInput } from "@/components/OTPInput";
import { Shield, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
      toast.error("Invalid credentials. Use demo credentials below.");
      return;
    }
    setLoading(true);
    setTimeout(() => { setLoading(false); setStep("otp"); toast.info("OTP sent to your device"); }, 600);
  };

  const handleOTP = (otp: string) => {
    if (otp !== DEFAULT_OTP) {
      toast.error("Invalid OTP. Default OTP is 987654");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      login(email, "super_admin");
      navigate("/super-admin");
      toast.success("Welcome back, Super Admin!");
    }, 400);
  };

  const autoFill = () => {
    setEmail(demo.email);
    setPassword(demo.password);
    toast.success("Credentials filled");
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
              <Shield className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">Super Admin</h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            {step === "login" ? "Sign in to manage the platform" : "Enter the 6-digit OTP"}
          </p>

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <Label className="text-xs mb-1 block">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="superadmin@plutus.ai"
                  required
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Password</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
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

        <div className="mt-4">
          <DemoCredentials email={demo.email} password={demo.password} onFill={autoFill} />
        </div>
      </div>
    </div>
  );
}
