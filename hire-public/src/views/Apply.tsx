import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, MapPin, Upload } from "lucide-react";
import { Logo } from "@pie/hire/components/ui-kit";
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
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-5 py-4"><div className="mx-auto max-w-5xl"><Logo /></div></header>
      <main className="mx-auto grid max-w-5xl gap-6 px-5 py-8 lg:grid-cols-5">
        {role.isLoading ? <BlockSkeleton count={2} className="lg:col-span-5 sm:grid-cols-1 lg:grid-cols-[3fr_2fr]" />
          : role.isError ? <ErrorState className="panel lg:col-span-5" title="Couldn't load this job" error={role.error} onRetry={() => void role.refetch()} />
          : !r ? (
          <p className="text-sm text-muted-foreground lg:col-span-5">This job link is not valid.</p>
        ) : (
          <>
            <section className="panel p-6 lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{r.company || "Open role"}</p>
              <h1 className="mt-1 font-display text-2xl font-bold text-foreground">{r.title}</h1>
              <p className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {r.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{r.location}</span>}
                <span>{r.exp_min}–{r.exp_max} yrs</span>
              </p>
              {r.skills && <div className="mt-3 flex flex-wrap gap-1">{r.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => <span key={s} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-foreground">{s}</span>)}</div>}
              <pre className="mt-5 whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{r.jd_text || "Job description will be shared by the recruiter."}</pre>
            </section>
            <section className="panel h-fit p-6 lg:col-span-2">
              {apply.data ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden="true" />
                  <h2 className="mt-3 font-display text-lg font-semibold text-foreground">{apply.data.already ? "You've already applied" : "Application sent"}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">The recruiter will contact you if your profile matches.</p>
                </div>
              ) : !r.open ? <p className="text-sm text-muted-foreground">This role is not accepting applications right now.</p> : (
                <form className="space-y-4" noValidate onSubmit={submit}>
                  <h2 className="font-display text-lg font-semibold text-foreground">Apply now</h2>
                  <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-secondary/40 px-4 py-5 text-sm font-medium text-foreground transition-colors hover:border-foreground/30">
                    <Upload className="size-4" aria-hidden="true" /> {reading ? "Reading résumé…" : f.resume_name || "Upload résumé to auto-fill"}
                    <input type="file" hidden accept=".pdf,.doc,.docx,.txt" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
                  </label>
                  <FormError>{err}</FormError>
                  <Field id="apply-full_name" label="Full name" error={errors.full_name} required><Input autoComplete="name" value={f.full_name} onChange={set("full_name")} /></Field>
                  <Field id="apply-email" label="Email" error={errors.email} required><Input type="email" autoComplete="email" value={f.email} onChange={set("email")} /></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field id="apply-phone" label="Phone"><Input type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} /></Field>
                    <Field id="apply-experience" label="Experience (yrs)"><Input type="number" min={0} value={f.experience_years} onChange={(e) => setF({ ...f, experience_years: Number(e.target.value) })} /></Field>
                  </div>
                  <Field id="apply-company" label="Current company"><Input autoComplete="organization" value={f.current_company} onChange={set("current_company")} /></Field>
                  <Field id="apply-skills" label="Key skills"><Input value={f.skills} onChange={set("skills")} /></Field>
                  <Button type="submit" className="w-full" loading={apply.isPending} disabled={reading}>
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
