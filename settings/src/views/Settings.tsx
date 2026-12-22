import { useState } from "react";
import type { ComponentType } from "react";
import { User, Users, Mail, Building2, PencilLine, Phone, Globe, MapPin, Briefcase, IdCard } from "lucide-react";
import { useAuth } from "@pie/auth";
import { Button, collectErrors, Field, focusFirstError, initials, InkPanel, Input, Page, PageHeader, requiredError, SectionCard, urlError } from "@pie/ui";
import { useMutation } from "@tanstack/react-query";
import { api, profileUpdatePayload } from "@pie/api-client";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();

  const adminName = user?.admin_name || user?.company_details?.admin_name || "";
  const companyName = user?.company_name || user?.company_details?.name || "";
  const industry = user?.industry || user?.company_details?.industry || "";
  const city = user?.city || user?.company_details?.city || "";
  const country = user?.country || user?.company_details?.country || "";
  const website = user?.website || user?.company_details?.website || "";
  const companySize = user?.company_size || user?.company_details?.company_size || "";
  const designation = user?.designation || "";
  
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const formFromUser = () => ({
    name: user?.name || "",
    admin_name: adminName,
    company_name: companyName,
    email: user?.email || "",
    role: user?.role || "",
    allocated_credits: user?.allocated_credits || user?.credits || 0,
    phone_number: user?.phone_number || "",
    industry,
    company_size: companySize,
    city,
    country,
    website,
    designation,
  });
  const [editForm, setEditForm] = useState(formFromUser);

  const updateMutation = useMutation({
    mutationFn: (data: Record<string, unknown>) => api.auth.updateMe(profileUpdatePayload(data)),
    onSuccess: async () => {
      toast.success("Profile saved");
      setIsEditing(false);
      await refreshUser();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Couldn't save your profile. Please try again.");
    }
  });

  const handleSave = (e?: React.FormEvent) => {
    e?.preventDefault();
    const found = collectErrors({
      name: requiredError(editForm.name, "Name"),
      website: editForm.website.trim() ? urlError(/^https?:\/\//i.test(editForm.website.trim()) ? editForm.website : `https://${editForm.website.trim()}`) : null,
    });
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "profile-");
      return;
    }
    updateMutation.mutate(editForm);
  };

  const handleCancel = () => {
    setEditForm(formFromUser());
    setErrors({});
    setIsEditing(false);
  };

  type Key = keyof typeof editForm;
  type FieldDef = { key: Key; label: string; type?: string; autoComplete?: string; wide?: boolean; required?: boolean };
  type Detail = { icon: ComponentType<{ className?: string }>; label: string; value: string; href?: string };
  const groups: { title: string; fields: FieldDef[]; details: Detail[] }[] = [
    {
      title: "Personal",
      fields: [
        { key: "name", label: "Name", autoComplete: "name", required: true },
        { key: "phone_number", label: "Phone number", type: "tel", autoComplete: "tel" },
        { key: "designation", label: "Designation", autoComplete: "organization-title" },
      ],
      details: [
        { icon: User, label: "Name", value: user?.name || "" },
        { icon: Phone, label: "Phone", value: user?.phone_number || "" },
        { icon: IdCard, label: "Designation", value: designation },
      ],
    },
    {
      title: "Company",
      fields: [
        { key: "admin_name", label: "Admin name" },
        { key: "company_name", label: "Company name", autoComplete: "organization" },
        { key: "industry", label: "Industry" },
        { key: "company_size", label: "Company size" },
        { key: "city", label: "City", autoComplete: "address-level2" },
        { key: "country", label: "Country", autoComplete: "country-name" },
        { key: "website", label: "Website", type: "url", autoComplete: "url", wide: true },
      ],
      details: [
        { icon: User, label: "Admin name", value: adminName },
        { icon: Building2, label: "Company", value: companyName },
        { icon: Briefcase, label: "Industry", value: industry },
        { icon: Users, label: "Company size", value: String(companySize || "") },
        { icon: MapPin, label: "Location", value: [city, country].filter(Boolean).join(", ") },
        { icon: Globe, label: "Website", value: website, href: website ? (website.startsWith("http") ? website : `https://${website}`) : undefined },
      ],
    },
  ];
  const roleLabel = user?.originalRole || user?.role?.replace("_", " ") || "Administrator";

  return (
    <Page>
      <PageHeader
        eyebrow="Account"
        title="Profile Settings"
        description="Your account and company details."
        actions={!isEditing && (
          <Button variant="outline" onClick={() => setIsEditing(true)} className="gap-2">
            <PencilLine className="h-4 w-4" aria-hidden="true" /> Edit profile
          </Button>
        )}
      />

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <InkPanel className="p-6 sm:p-8 xl:sticky xl:top-6">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 font-display text-xl font-semibold" aria-hidden="true">
            {initials(isEditing ? editForm.name : user?.name)}
          </span>
          <h2 className="mt-5 truncate font-display text-2xl font-semibold">{user?.name || "Your profile"}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted">
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 wrap-anywhere">{user?.email ?? ""}</span>
          </p>
          <dl className="mt-6 space-y-3 border-t border-white/10 pt-5">
            <div>
              <dt className="label-mono text-ink-muted">Role</dt>
              <dd className="mt-1 text-sm font-semibold capitalize">{roleLabel.toLowerCase()}</dd>
            </div>
            {companyName && (
              <div>
                <dt className="label-mono text-ink-muted">Company</dt>
                <dd className="mt-1 text-sm font-semibold wrap-anywhere">{companyName}</dd>
              </div>
            )}
          </dl>
        </InkPanel>

        {isEditing ? (
          <form onSubmit={handleSave} noValidate className="space-y-6 xl:col-span-2">
            {groups.map((g) => (
              <SectionCard key={g.title} title={g.title}>
                <div className="grid grid-cols-1 gap-4 p-(--panel-gutter) sm:grid-cols-2">
                  {g.fields.map((f) => (
                    <Field key={f.key} id={`profile-${f.key}`} label={f.label} error={errors[f.key]} required={f.required} className={f.wide ? "sm:col-span-2" : undefined}>
                      <Input
                        type={f.type ?? "text"}
                        autoComplete={f.autoComplete ?? "off"}
                        value={String(editForm[f.key] ?? "")}
                        onChange={(e) => setEditForm({ ...editForm, [f.key]: e.target.value })}
                        disabled={updateMutation.isPending}
                      />
                    </Field>
                  ))}
                  {g.title === "Personal" && (
                    <Field id="profile-email" label="Email address" hint="Email is changed through a separate verification step." className="sm:col-span-2">
                      <Input value={editForm.email} type="email" disabled readOnly />
                    </Field>
                  )}
                </div>
              </SectionCard>
            ))}
            <div className="flex flex-wrap items-center justify-end gap-3">
              <Button type="button" variant="outline" onClick={handleCancel} disabled={updateMutation.isPending}>Cancel</Button>
              <Button type="submit" loading={updateMutation.isPending}>Save changes</Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6 xl:col-span-2">
            {groups.map((g) => (
              <SectionCard key={g.title} title={g.title}>
                <dl className="grid grid-cols-1 gap-x-6 gap-y-5 p-(--panel-gutter) sm:grid-cols-2">
                  {g.details.map(({ icon: Icon, label, value, href }) => (
                    <div key={label} className="space-y-1">
                      <dt className="label-mono flex items-center gap-1.5 text-muted-foreground">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
                      </dt>
                      <dd className="text-sm font-medium text-foreground">
                        {!value ? (
                          <span className="font-normal text-muted-foreground">Not added</span>
                        ) : href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{value}</a>
                        ) : value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </SectionCard>
            ))}
          </div>
        )}
      </div>
    </Page>
  );
}
