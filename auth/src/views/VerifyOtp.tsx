import { useState, useEffect } from "react";
import { useCountdown } from "@/components/useCountdown";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@pie/auth";
import { OTPInput } from "@/components/OTPInput";
import { Button, FormError } from "@pie/ui";
import { AuthCard } from "@/components/AuthCard";
import { api } from "@pie/api-client";

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const email = location.state?.email;

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { left: timer, restart } = useCountdown(30);
  const [formError, setFormError] = useState("");
  // Bumped after a wrong code so the boxes clear and the first one takes focus again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!email) {
      toast.error("Invalid session. Please login again.");
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  const handleOTP = async (otp: string) => {
    setLoading(true);
    setFormError("");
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
    } catch (error: unknown) {
      const message = (error as Error).message || "Invalid OTP";
      setFormError(message);
      toast.error(message);
      setAttempt((n) => n + 1);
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
      restart();
    } catch (error: unknown) {
      toast.error((error as Error).message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  if (!email) return null;

  return (
    <AuthCard
      title="Verify OTP"
      subtitle={<>Enter the 6-digit code sent to <span className="font-medium text-foreground">{email}</span></>}
    >
      <div className="space-y-5">
        <FormError>{formError}</FormError>
        <div className="relative" aria-busy={loading}>
          {loading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-background/50" role="status" aria-label="Checking code">
              <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
            </div>
          )}
          <OTPInput key={attempt} onComplete={handleOTP} disabled={loading} />
        </div>

        <div className="flex flex-col gap-4 pt-4 text-center">
          <Button type="button" variant="outline" onClick={handleResend} disabled={timer > 0 || loading} loading={resending} className="w-full">
            {timer > 0 ? `Resend OTP in ${timer}s` : "Resend OTP"}
          </Button>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="w-full cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
            disabled={loading}
          >
            Back to login
          </button>
        </div>
      </div>
    </AuthCard>
  );
}
