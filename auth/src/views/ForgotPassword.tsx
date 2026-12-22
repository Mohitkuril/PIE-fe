import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, collectErrors, emailError, Field, focusFirstError, FormError, Input, minLengthError, PasswordInput } from "@pie/ui";
import { api } from "@pie/api-client";
import { OTPInput } from "@/components/OTPInput";
import { AuthCard } from "@/components/AuthCard";
import { useCountdown } from "@/components/useCountdown";

type Step = "email" | "otp" | "reset";

const TITLES: Record<Step, string> = { email: "Reset Password", otp: "Verify Code", reset: "New Password" };

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  // Bumped after a wrong code so the boxes clear and the first one takes focus again.
  const [attempt, setAttempt] = useState(0);
  const { left: timer, restart } = useCountdown(30);
  const navigate = useNavigate();

  const fail = (error: unknown, fallback: string) => {
    const message = (error as Error).message || fallback;
    setFormError(message);
    toast.error(message);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({ email: emailError(email) });
    setErrors(found);
    setFormError("");
    if (found.email) {
      focusFirstError(found, "forgot-");
      return;
    }
    setLoading(true);
    try {
      await api.auth.forgotPassword({ email });
      setStep("otp");
      restart();
      toast.success("Verification code sent to your email");
    } catch (error: unknown) {
      fail(error, "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleOTP = async (otp: string) => {
    setLoading(true);
    setFormError("");
    try {
      const response = await api.auth.verifyForgotPasswordOtp({ email, otp });
      if (response.data?.reset_token) {
        setResetToken(response.data.reset_token);
        setStep("reset");
        toast.success("Code verified successfully");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: unknown) {
      fail(error, "Invalid OTP");
      setAttempt((n) => n + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    setResending(true);
    setFormError("");
    try {
      await api.auth.forgotPassword({ email });
      restart();
      toast.success("A new code is on its way");
    } catch (error: unknown) {
      fail(error, "Failed to resend the code");
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({
      new_password: minLengthError(newPassword, 8, "Password"),
      confirm_password: !confirmPassword ? "Confirm your new password" : confirmPassword !== newPassword ? "Passwords do not match" : null,
    });
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      focusFirstError(found, "forgot-");
      return;
    }
    setLoading(true);
    try {
      await api.auth.resetPassword({ reset_token: resetToken, new_password: newPassword });
      toast.success("Password reset successfully! You can now log in.");
      navigate("/login");
    } catch (error: unknown) {
      fail(error, "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  const subtitle =
    step === "email" ? "Enter your email to receive a reset code"
    : step === "otp" ? `Enter the 6-digit code sent to ${email}`
    : "Create a secure new password";

  return (
    <AuthCard title={TITLES[step]} subtitle={subtitle} back={{ label: "Back to Login", to: "/login" }}>
      <FormError className="mb-4">{formError}</FormError>

      {step === "email" && (
        <form onSubmit={handleSendEmail} noValidate className="space-y-4">
          <Field id="forgot-email" label="Email" error={errors.email} required>
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your registered email" />
          </Field>
          <Button type="submit" size="lg" loading={loading} className="w-full">
            {loading ? "Sending..." : "Send Verification Code"}
          </Button>
        </form>
      )}

      {step === "otp" && (
        <div className="space-y-5">
          <div className="relative" aria-busy={loading}>
            {loading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-background/50" role="status" aria-label="Checking code">
                <Loader2 className="h-5 w-5 animate-spin text-primary" aria-hidden="true" />
              </div>
            )}
            <OTPInput key={attempt} onComplete={handleOTP} disabled={loading} />
          </div>
          <Button type="button" variant="outline" onClick={handleResend} disabled={timer > 0 || loading} loading={resending} className="w-full">
            {timer > 0 ? `Resend code in ${timer}s` : "Resend code"}
          </Button>
          <button
            type="button"
            onClick={() => { setStep("email"); setFormError(""); }}
            className="w-full cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Use a different email
          </button>
        </div>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} noValidate className="space-y-4">
          <Field id="forgot-new_password" label="New Password" error={errors.new_password} hint="At least 8 characters" required>
            <PasswordInput autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <Field id="forgot-confirm_password" label="Confirm Password" error={errors.confirm_password} required>
            <PasswordInput autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
          </Field>
          <Button type="submit" size="lg" loading={loading} className="w-full">
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
