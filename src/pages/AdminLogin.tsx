import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, DEMO_USERS, DEFAULT_OTP } from "@/contexts/AuthContext";
import { DemoCredentials } from "@/components/DemoCredentials";
import { OTPInput } from "@/components/OTPInput";
import { Brain, ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Step = "login" | "otp";

export default function AdminLogin() {
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const demo = DEMO_USERS.admin;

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
      login(email, "admin");
      navigate("/admin");
      toast.success("Welcome back!");
    }, 400);
  };

  const autoFill = () => {
    setEmail(demo.email);
    setPassword(demo.password);
    toast.success("Credentials filled");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/3 w-72 h-72 rounded-full bg-info/3 blur-[80px]" />
      </div>

      <div className="w-full max-w-sm relative">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Home
        </button>

        <div className="bg-card rounded-xl border border-border p-7 shadow-card animate-scale-in">
          <div className="flex items-center justify-center mb-5">
            <div className="h-12 w-12 rounded-xl bg-gradient-gold flex items-center justify-center shadow-gold">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">Admin Login</h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            {step === "login" ? "Sign in to access hiring intelligence" : "Enter the 6-digit OTP"}
          </p>

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm
                             placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="admin@plutus.ai"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-secondary border border-border text-foreground text-sm
                             placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-lg bg-gradient-gold text-primary-foreground font-semibold text-sm
                           hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Verifying..." : "Continue"}
              </button>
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
