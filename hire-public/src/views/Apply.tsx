import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { BriefcaseBusiness, CheckCircle2, MapPin, Upload } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { fnApplyToRole, fnPublicRole } from "@pie/api-client";
import { extractJdText } from "@pie/hire/utils/jd-file";
import { parseResume } from "@pie/hire/utils/resume-parse";
import { useParams } from "react-router-dom";
import { BlockSkeleton, Button, collectErrors, emailError, ErrorState, Field, focusFirstError, FormError, Input, requiredError } from "@pie/ui";

type Errors = Partial<Record<"full_name" | "email", string>>;

function ApplyPage() {
  const { roleId } = useParams();
  const role = useQuery({ queryKey: ["public-role", roleId], queryFn: () => fnPublicRole({ data: { role_id: roleId } }) });
  const [f, setF] = useState({ full_name: "", email: "", phone: "", current_company: "", experience_years: 0, skills: "", resume_text: "", resume_name: "" });
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const apply = useMutation({
    mutationFn: () => fnApplyToRole({ data: { role_id: roleId, ...f } }),
    onError: (e) => setErr(e instanceof Error && !e.message.startsWith("[") ? e.message : "Please check your name and email."),
  });
  async function onFile(file: File) {
    setReading(true);
    try {
      const text = await extractJdText(file);
      const p = parseResume(text);
      setF((x) => ({ ...x, full_name: p.name || x.full_name, email: p.email || x.email, phone: p.phone || x.phone, current_company: p.company || x.current_company, resume_text: text, resume_name: file.name }));
    } catch { setErr("Could not read that file — fill in the fields instead."); }
    setReading(false);
  }
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = collectErrors({ full_name: requiredError(f.full_name, "Full name"), email: emailError(f.email) });
    setErrors(found);
    setErr("");
    if (Object.keys(found).length) { focusFirstError(found, "apply-"); return; }
    apply.mutate();
  };
  const r = role.data;

  return (
    <div className="min-h-svh bg-background text-foreground">
      <PublicHeader />
      <main className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-5">
        {role.isLoading ? <BlockSkeleton count={2} className="lg:col-span-5 sm:grid-cols-1 lg:grid-cols-[3fr_2fr]" />
          : role.isError ? <ErrorState className="panel lg:col-span-5" title="Couldn't load this job" error={role.error} onRetry={() => void role.refetch()} />
          : !r ? (
          <p className="text-sm text-muted-foreground lg:col-span-5">This job link is not valid.</p>
        ) : (
          <>
            <section className="panel min-w-0 overflow-hidden [overflow-wrap:anywhere] motion-safe:animate-fade-in lg:col-span-3">
              <div className="pie-ink bg-ink p-5 text-ink-foreground sm:p-8">
                <p className="label-mono text-coral">{r.company || "Open role"}</p>
                <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight">{r.title}</h1>
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
                  {r.location && <span className="inline-flex items-center gap-2"><MapPin className="size-4 shrink-0" aria-hidden="true" />{r.location}</span>}
                  <span className="inline-flex items-center gap-2"><BriefcaseBusiness className="size-4 shrink-0" aria-hidden="true" />{r.exp_min}–{r.exp_max} yrs</span>
                </p>
              </div>
              <div className="space-y-5 p-5 sm:p-8">
                {r.skills && <div className="flex flex-wrap gap-2">{r.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">{s}</span>)}</div>}
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-muted-foreground">{r.jd_text || "Job description will be shared by the recruiter."}</p>
              </div>
            </section>
            <section className="panel min-w-0 p-5 motion-safe:animate-fade-in sm:p-6 lg:col-span-2">
              {apply.data ? (
                <div role="status" className="py-8 text-center motion-safe:animate-scale-in">
                  <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-lg font-semibold text-foreground">{apply.data.already ? "You've already applied" : "Application sent"}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">The recruiter will contact you if your profile matches.</p>
                </div>
              ) : !r.open ? <p className="text-sm text-muted-foreground">This role is not accepting applications right now.</p> : (
                <form className="space-y-4" noValidate onSubmit={submit}>
                  <h2 className="font-display text-xl font-semibold tracking-tight">Apply now</h2>
                  <label className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input bg-secondary/40 p-4 text-sm font-medium transition-colors hover:border-primary focus-within:ring-2 focus-within:ring-ring">
                    <Upload className="size-5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 [overflow-wrap:anywhere]" aria-live="polite">
                      {reading ? "Reading résumé…" : f.resume_name || "Upload résumé to auto-fill"}
                      <span className="mt-1 block text-xs font-normal text-muted-foreground">PDF, DOC, DOCX or TXT</span>
                    </span>
                    <input type="file" className="sr-only" aria-label="Upload résumé to auto-fill" accept=".pdf,.doc,.docx,.txt" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
                  </label>
                  <FormError>{err}</FormError>
                  <Field id="apply-full_name" label="Full name" error={errors.full_name} required><Input autoComplete="name" value={f.full_name} onChange={set("full_name")} /></Field>
                  <Field id="apply-email" label="Email" error={errors.email} required><Input type="email" autoComplete="email" value={f.email} onChange={set("email")} /></Field>
                  <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                    <Field id="apply-phone" label="Phone"><Input type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></Field>
                    <Field id="apply-experience" label="Experience (yrs)"><Input type="number" min={0} value={f.experience_years} onChange={(e) => setF({ ...f, experience_years: Number(e.target.value) })} /></Field>
                  </div>
                  <Field id="apply-company" label="Current company"><Input autoComplete="organization" value={f.current_company} onChange={set("current_company")} /></Field>
                  <Field id="apply-skills" label="Key skills"><Input value={f.skills} onChange={set("skills")} /></Field>
                  <Button type="submit" size="lg" className="w-full" loading={apply.isPending} disabled={reading}>
                    {apply.isPending ? "Sending…" : "Submit application"}
                  </Button>
                </form>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default ApplyPage;
