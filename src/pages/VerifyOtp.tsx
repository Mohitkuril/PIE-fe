import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Brain, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { OTPInput } from "@/components/OTPInput";
import { Button } from "@/components/ui/button";
import { api } from "@/api/auth";

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const email = location.state?.email;

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (!email) {
      toast.error("Invalid session. Please login again.");
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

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

  const handleResend = async () => {
    if (timer > 0) return;
    setResending(true);
    try {
      await api.auth.resendOTP({ email, context: "login" });
      toast.success("OTP resent successfully!");
      setTimer(30);
    } catch (error: any) {
      toast.error(error.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm relative">
        <div className="bg-card rounded-xl border border-border p-7 shadow-sm animate-scale-in">
          <div className="flex items-center justify-center mb-5">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center mb-2">Verify OTP</h1>
          <p className="text-muted-foreground text-center text-sm mb-1">
            Enter the 6-digit code sent to
          </p>
          <p className="text-foreground font-medium text-center text-sm mb-8 truncate px-2">
            {email}
          </p>

          <div className="space-y-5">
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 rounded-md">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              )}
              <OTPInput onComplete={handleOTP} />
            </div>

            <div className="pt-6 text-center flex flex-col gap-4">
              <Button
                type="button"
                onClick={handleResend}
                disabled={timer > 0 || resending || loading}
                className="w-full text-xs gap-2"
              >
                {resending && <Loader2 className="h-3 w-3 animate-spin" />}
                {timer > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
              </Button>

              <button
                onClick={() => navigate("/login")}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
                disabled={loading}
              >
                ← Back to login
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
