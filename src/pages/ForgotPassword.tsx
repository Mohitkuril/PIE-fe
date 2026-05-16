import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Brain, Loader2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { OTPInput } from "@/components/OTPInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/api/auth";

type Step = "email" | "otp" | "reset";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      await api.auth.forgotPassword({ email });
      setStep("otp");
      toast.success("Verification code sent to your email");
    } catch (error: any) {
      toast.error(error.message || "Failed to send verification code");
    } finally {
      setLoading(false);
    }
  };

  const handleOTP = async (otp: string) => {
    setLoading(true);
    try {
      const response = await api.auth.verifyForgotPasswordOtp({ email, otp });
      if (response.data?.reset_token) {
        setResetToken(response.data.reset_token);
        setStep("reset");
        toast.success("Code verified successfully");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      toast.error(error.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await api.auth.resetPassword({ reset_token: resetToken, new_password: newPassword });
      toast.success("Password reset successfully! You can now log in.");
      navigate("/login");
    } catch (error: any) {
      toast.error(error.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm relative">
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Login
        </button>

        <div className="bg-card rounded-xl border border-border p-7 shadow-sm animate-scale-in">
          <div className="flex items-center justify-center mb-5">
            <div className="h-12 w-12 rounded-xl bg-primary flex items-center justify-center">
              {step === "reset" ? (
                <ShieldCheck className="h-6 w-6 text-primary-foreground" />
              ) : (
                <Brain className="h-6 w-6 text-primary-foreground" />
              )}
            </div>
          </div>
          <h1 className="text-xl font-bold text-center mb-0.5">
            {step === "email" && "Reset Password"}
            {step === "otp" && "Verify Code"}
            {step === "reset" && "New Password"}
          </h1>
          <p className="text-muted-foreground text-center text-xs mb-6">
            {step === "email" && "Enter your email to receive a reset code"}
            {step === "otp" && `Enter the 6-digit code sent to ${email}`}
            {step === "reset" && "Create a secure new password"}
          </p>

          {step === "email" && (
            <form onSubmit={handleSendEmail} className="space-y-3.5">
              <div>
                <Label className="text-xs mb-1 block">Email</Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  required
                />
              </div>
              <Button type="submit" disabled={loading || !email} className="w-full gap-2 mt-2">
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Sending..." : "Send Verification Code"}
              </Button>
            </form>
          )}

          {step === "otp" && (
            <div className="space-y-5">
              <OTPInput onComplete={handleOTP} />
              <button
                onClick={() => setStep("email")}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Use a different email
              </button>
            </div>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div>
                <Label className="text-xs mb-1 block">New Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={8}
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
              </div>
              
              <div>
                <Label className="text-xs mb-1 block">Confirm Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={8}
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
              </div>

              <Button type="submit" disabled={loading || !newPassword || !confirmPassword} className="w-full gap-2 mt-2">
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {loading ? "Resetting..." : "Reset Password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
