import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button, collectErrors, emailError, Field, focusFirstError, FormError, Input, PasswordInput, requiredError } from "@pie/ui";
import { api } from "@pie/api-client";
import { AuthCard, AuthLink } from "@/components/AuthCard";

type Errors = Partial<Record<"email" | "password", string>>;

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({ email: emailError(email), password: requiredError(password, "Password") });
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      focusFirstError(found, "login-");
      return;
    }
    setLoading(true);
    try {
      await api.auth.login({ email, password });
      toast.info("OTP sent to your email");
      navigate("/verify-otp", { state: { email } });
    } catch (error: unknown) {
      const message = (error as Error).message || "Invalid credentials";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Login"
      subtitle="Sign in to your account"
      back={{ label: "Home", to: "/" }}
      footer={<AuthLink onClick={() => navigate("/register")}>Don&apos;t have an admin account? Register</AuthLink>}
    >
      <form onSubmit={handleLogin} noValidate className="space-y-4">
        <FormError>{formError}</FormError>
        <Field id="login-email" label="Email" error={errors.email} required>
          <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />
        </Field>
        <div className="space-y-1">
          <Field id="login-password" label="Password" error={errors.password} required>
            <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
          </Field>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="cursor-pointer rounded-sm text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Forgot password?
            </button>
          </div>
        </div>
        <Button type="submit" loading={loading} className="w-full">
          {loading ? "Verifying..." : "Continue"}
        </Button>
      </form>
    </AuthCard>
  );
}
