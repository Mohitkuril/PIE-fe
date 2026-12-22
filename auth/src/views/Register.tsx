import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "@pie/api-client";
import { Button, collectErrors, emailError, Field, focusFirstError, FormError, Input, minLengthError, PasswordInput, requiredError, urlError } from "@pie/ui";
import { AuthCard, AuthLink } from "@/components/AuthCard";

const EMPTY = {
  admin_name: "",
  email: "",
  phone_number: "",
  company_name: "",
  industry: "",
  company_size: "",
  city: "",
  country: "",
  website: "",
  password: "",
};
type FormKey = keyof typeof EMPTY;

function validate(form: typeof EMPTY) {
  return collectErrors<FormKey>({
    admin_name: requiredError(form.admin_name, "Admin name"),
    email: emailError(form.email),
    password: minLengthError(form.password, 8, "Password"),
    phone_number: requiredError(form.phone_number, "Phone number"),
    company_name: requiredError(form.company_name, "Company name"),
    industry: requiredError(form.industry, "Industry"),
    company_size: requiredError(form.company_size, "Company size"),
    website: urlError(form.website),
    city: requiredError(form.city, "City"),
    country: requiredError(form.country, "Country"),
  });
}

export default function Register() {
  const [formData, setFormData] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FormKey, string>>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as FormKey;
    setFormData((prev) => ({ ...prev, [name]: e.target.value }));
    // Clear a field's error as soon as the user edits it.
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(formData);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) {
      focusFirstError(found, "register-");
      return;
    }
    setLoading(true);
    try {
      const response = await api.auth.register(formData);
      if (response.success) {
        toast.success(response.message || "Registration successful");
        navigate("/login");
      } else {
        const message = response.message || "Registration failed";
        setFormError(message);
        toast.error(message);
      }
    } catch (error: unknown) {
      const message = (error as Error).message || "An error occurred during registration";
      setFormError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const field = (name: FormKey, label: string, input: React.ReactElement) => (
    <Field id={`register-${name}`} label={label} error={errors[name]} required>
      {input}
    </Field>
  );
  const text = (name: FormKey, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Input name={name} value={formData[name]} onChange={handleChange} {...extra} />
  );

  return (
    <AuthCard
      title="Admin Registration"
      subtitle="Create an admin account to manage your organization"
      back={{ label: "Home", to: "/" }}
      wide
      footer={<AuthLink onClick={() => navigate("/login")}>Already have an account? <span className="font-semibold text-primary">Sign in</span></AuthLink>}
    >
      <form onSubmit={handleRegister} noValidate className="space-y-6">
        <FormError>{formError}</FormError>
        <fieldset className="grid min-w-0 grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <legend className="label-mono mb-3 text-muted-foreground">Account details</legend>
          {field("admin_name", "Admin Name", text("admin_name", { autoComplete: "name" }))}
          {field("email", "Email", text("email", { type: "email", autoComplete: "email" }))}
          {field("password", "Password", <PasswordInput name="password" autoComplete="new-password" placeholder="At least 8 characters" value={formData.password} onChange={handleChange} />)}
          {field("phone_number", "Phone Number", text("phone_number", { type: "tel", autoComplete: "tel" }))}
        </fieldset>
        <fieldset className="grid min-w-0 grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <legend className="label-mono mb-3 text-muted-foreground">Company details</legend>
          {field("company_name", "Company Name", text("company_name", { autoComplete: "organization" }))}
          {field("industry", "Industry", text("industry"))}
          {field("company_size", "Company Size", text("company_size"))}
          {field("website", "Website", text("website", { type: "url", placeholder: "https://", autoComplete: "url" }))}
          {field("city", "City", text("city", { autoComplete: "address-level2" }))}
          {field("country", "Country", text("country", { autoComplete: "country-name" }))}
        </fieldset>
        <Button type="submit" size="lg" loading={loading} className="w-full">
          {loading ? "Registering…" : "Register"}
        </Button>
      </form>
    </AuthCard>
  );
}
