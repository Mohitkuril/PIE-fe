import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button, collectErrors, Field, focusFirstError, FormError, Input, minLengthError, PasswordInput, requiredError } from "@pie/ui";
import { api } from "@pie/api-client";
import { AuthCard } from "@/components/AuthCard";

export default function CreateUser() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({
      name: requiredError(name, "Full name"),
      phone: requiredError(phoneNumber, "Phone number"),
      password: minLengthError(password, 8, "Password"),
    });
    setErrors(found);
    setFormError(token ? "" : "This invitation link is missing its token. Open the link from your invitation email again.");
    if (Object.keys(found).length) {
      focusFirstError(found, "invite-");
      return;
    }
    if (!token) return;

    setLoading(true);
    try {
      await api.auth.registerFromInvite({
        invite_token: token,
        name,
        password,
        phone_number: phoneNumber,
      });
      toast.success("Account set up successfully! Please log in.");
      navigate("/login");
    } catch (error: unknown) {
      const message = (error as Error).message || "Failed to register account. The invitation link might be expired or invalid.";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Activate Account" subtitle="Enter your details to complete your registration" back={{ label: "Back to Login", to: "/login" }}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormError>{formError}</FormError>
        <Field id="invite-name" label="Full Name" error={errors.name} required>
          <Input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
        </Field>
        <Field id="invite-phone" label="Phone Number" error={errors.phone} required>
          <Input type="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Your phone number" />
        </Field>
        <Field id="invite-password" label="Password" error={errors.password} hint="At least 8 characters" required>
          <PasswordInput autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Button type="submit" size="lg" loading={loading} className="w-full">
          {loading ? "Registering..." : "Activate Account"}
        </Button>
      </form>
    </AuthCard>
  );
}
