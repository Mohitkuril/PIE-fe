import { useState } from "react";
import { toast } from "sonner";
import { Button, cn, collectErrors, emailError, Field, focusFirstError, Input, Page, PageHeader, SectionCard } from "@pie/ui";
import { Check, Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@pie/api-client";

const ROLES = [
  { value: "VIEWER", label: "Viewer", detail: "Can view data and reports but cannot make changes." },
  { value: "ANALYZER", label: "Analyzer", detail: "Can run intelligence analysis and view candidates." },
  { value: "ADMIN", label: "Admin", detail: "Has full access to modify jobs, users, and platform settings." },
];
const roleLabel = (value: string) => ROLES.find((r) => r.value === value)?.label ?? value;

export default function InvitationsPage() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({ email: "", role: "VIEWER" });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [sent, setSent] = useState<{ email: string; role: string; at: Date }[]>([]);

  const inviteMutation = useMutation({
    mutationFn: (data: { email: string; role: string }) => adminApi.inviteUser(data),
    onSuccess: (_res, invite) => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(`Invitation sent to ${invite.email}. They'll get an email with their sign-in details.`);
      setSent((list) => [{ ...invite, at: new Date() }, ...list]);
      setFormData({ email: "", role: "VIEWER" });
      setErrors({});
    },
    onError: (err: Error) => {
      toast.error(err.message || "Couldn't send the invitation. Check the email and try again.");
    }
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({ email: emailError(formData.email) });
    setErrors(found);
    if (Object.keys(found).length) {
      focusFirstError(found, "invite-");
      return;
    }
    inviteMutation.mutate(formData);
  };

  return (
    <Page>
      <PageHeader eyebrow="PIE · Admin" title="Invitations" description="Invite people to your team and choose what they can do. They'll get an email with their sign-in details." />

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard title="Send invitation" className="xl:col-span-2">
          <form onSubmit={handleInvite} noValidate className="space-y-6 p-(--panel-gutter)">
            <Field id="invite-email" label="Email address" error={errors.email} required className="max-w-lg">
              <Input
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))}
                placeholder="name@company.com"
                disabled={inviteMutation.isPending}
              />
            </Field>

            <fieldset className="space-y-2" disabled={inviteMutation.isPending}>
              <legend className="mb-2 text-sm font-medium text-foreground">Role <span className="text-destructive-text" aria-hidden="true">*</span></legend>
              <div className="grid gap-3 lg:grid-cols-3">
                {ROLES.map((r) => {
                  const active = formData.role === r.value;
                  return (
                    <label
                      key={r.value}
                      className={cn(
                        "relative flex cursor-pointer flex-col gap-1 rounded-lg border p-4 transition-colors duration-150 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/15",
                        active ? "border-foreground bg-secondary/60" : "border-border bg-card hover:border-foreground/25",
                      )}
                    >
                      <input
                        type="radio"
                        name="invite-role"
                        value={r.value}
                        checked={active}
                        onChange={() => setFormData(p => ({ ...p, role: r.value }))}
                        className="sr-only"
                      />
                      <span className="flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
                        {r.label}
                        {active && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">{r.detail}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex justify-end border-t border-border pt-5">
              <Button type="submit" className="gap-2" loading={inviteMutation.isPending}>
                {!inviteMutation.isPending && <Send className="h-4 w-4" aria-hidden="true" />}
                {inviteMutation.isPending ? "Sending invite…" : "Send invite"}
              </Button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Sent this session" description="Invitations you've sent since opening this page">
          {sent.length === 0 ? (
            <p className="px-(--panel-gutter) py-8 text-center text-sm text-muted-foreground">Nothing sent yet.</p>
          ) : (
            <ul className="divide-y divide-border/70" aria-live="polite">
              {sent.map((s) => (
                <li key={`${s.email}-${s.at.getTime()}`} className="flex items-center justify-between gap-3 px-(--panel-gutter) py-3.5">
                  <div className="min-w-0">
                    <p className="wrap-anywhere text-sm font-semibold text-foreground">{s.email}</p>
                    <p className="label-mono mt-0.5 text-muted-foreground">{roleLabel(s.role)}</p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">{s.at.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </Page>
  );
}
