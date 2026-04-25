import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth, DEMO_USERS, DEFAULT_OTP, UserRole } from "@/contexts/AuthContext";
import { OTPInput } from "@/components/OTPInput";
import { DemoCredentials } from "@/components/DemoCredentials";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Step = "login" | "otp";

const credentialsList = Object.values(DEMO_USERS);

function getHomePath(role: UserRole) {
  if (role === "super_admin") return "/super-admin";
  if (role === "user") return "/user";
  return "/admin";
}

export default function Login() {
  const [step, setStep] = useState<Step>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [matchedRole, setMatchedRole] = useState<UserRole | null>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const matchedDemo = useMemo(
    () => credentialsList.find((d) => d.email === email) ?? credentialsList[0],
    [email],
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = credentialsList.find((d) => d.email === email && d.password === password);

    if (!matched) {
      toast.error("Invalid credentials. Use demo credentials below.");
      return;
    }

    if ((matched as any).isBlocked) {
      toast.error("Your account is blocked. Contact your admin.");
      return;
    }

    setMatchedRole(matched.role);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStep("otp");
      toast.info("OTP sent to your device");
    }, 600);
  };

  const handleOTP = (otp: string) => {
    if (otp !== DEFAULT_OTP) {
      toast.error("Invalid OTP. Default OTP is 987654");
      return;
    }

    if (!matchedRole) return;

    setLoading(true);
    setTimeout(() => {
      login(email, matchedRole);
      navigate(getHomePath(matchedRole));
      toast.success("Welcome back!");
    }, 400);
  };

  const autoFill = () => {
    setEmail(matchedDemo.email);
    setPassword(matchedDemo.password);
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
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">Role Based Login</h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            {step === "login" ? "Sign in to continue as super admin, admin, or user" : "Enter the 6-digit OTP"}
          </p>

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div>
                <Label className="text-xs mb-1 block">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@plutus.ai"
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
          <DemoCredentials
            email={matchedDemo.email}
            password={matchedDemo.password}
            onFill={autoFill}
            allCredentials={credentialsList.map((item) => ({
              role: item.role.replace("_", " "),
              email: item.email,
              password: item.password,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
