import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Badge, Button, EmptyState, ErrorState, Field, Input, SectionCard, TableSkeleton, Textarea } from "@pie/ui";
import { fnClientLogin, fnClientSubmit, fnClientWorkspace } from "@pie/api-client";
import { Logo } from "@pie/hire/components/ui-kit";

const SESSION_KEY = "pie_client_session";
const SELECT = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground";

type Application = { id: string; role_id: string; stage: string; ats_candidates?: { full_name?: string }; ats_resume_bank?: { score?: number | null }; reports?: { technical_score?: number | null } };
type Role = { id: string; title: string; status: string };
type Submission = { id: string; full_name: string; application_id: string | null };
type Workspace = { applications: Application[]; roles: Role[]; submissions: Submission[] };

/** Shared client view: the client signs in with an email and private code, follows the pipeline and submits candidates. */
function ClientAccess() {
  const qc = useQueryClient();
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [job, setJob] = useState("");
  const [name, setName] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [resume, setResume] = useState("");
  useEffect(() => setToken(sessionStorage.getItem(SESSION_KEY) ?? ""), []);
  const q = useQuery({ queryKey: ["client-workspace", token], enabled: !!token, queryFn: () => fnClientWorkspace({ data: { token } }) as Promise<Workspace> });

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); } catch (e) { toast.error(e instanceof Error ? e.message : "Could not save"); } finally { setBusy(false); }
  }
  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const r = await fnClientLogin({ data: { email, code } });
      sessionStorage.setItem(SESSION_KEY, r.token);
      setToken(r.token);
      setCode("");
    });
  };
  const signOut = () => { sessionStorage.removeItem(SESSION_KEY); setToken(""); qc.clear(); };
  const submitCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await fnClientSubmit({ data: { token, role_id: job, name, email: candidateEmail, phone: "", resume } });
      setName(""); setCandidateEmail(""); setResume("");
      await q.refetch();
      toast.success("Submitted for recruiter review");
    });
  };
  const d = q.data;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Link to="/hire/site" aria-label="PIE Hire home"><Logo /></Link>
          {token && <Button compact variant="ghost" onClick={signOut}>Sign out</Button>}
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-5 py-10">
        <div>
          <p className="label-mono text-muted-foreground">PIE Hire · Client access</p>
          <h1 className="mt-2 font-display text-[28px] font-semibold leading-tight">Client workspace</h1>
        </div>

        {!token ? (
          <SectionCard title="Sign in" description="Use the email and private access code your recruiter shared." className="max-w-md">
            <form className="space-y-4 p-6" onSubmit={signIn}>
              <Field id="client-email" label="Client email" required><Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
              <Field id="client-code" label="Private access code" required><Input type="password" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} /></Field>
              <Button type="submit" className="w-full" loading={busy}>Sign in to client workspace</Button>
            </form>
          </SectionCard>
        ) : q.isError ? (
          <ErrorState className="panel" title="Client access unavailable" error="Sign out and sign in again." />
        ) : !d ? (
          <div className="panel overflow-hidden"><TableSkeleton rows={4} columns={5} /></div>
        ) : (
          <>
            <SectionCard title="Your pipeline" description="Read-only. Your recruiter moves candidates between stages.">
              {d.applications.length === 0 ? <EmptyState title="No candidates in your pipeline yet." className="py-10" /> : (
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead><tr><th>Candidate</th><th>Job</th><th>Stage</th><th className="text-right">CV–JD</th><th className="text-right">Assessment</th></tr></thead>
                    <tbody>
                      {d.applications.map((a) => (
                        <tr key={a.id}>
                          <td className="font-medium">{a.ats_candidates?.full_name}</td>
                          <td>{d.roles.find((r) => r.id === a.role_id)?.title}</td>
                          <td><Badge variant="secondary" className="capitalize">{a.stage}</Badge></td>
                          <td className="text-right tabular-nums">{a.ats_resume_bank?.score ?? "Pending"}</td>
                          <td className="text-right tabular-nums">{a.reports?.technical_score ?? "Pending"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            <div className="grid gap-6 lg:grid-cols-5">
              <SectionCard title="Submit a candidate" className="lg:col-span-3">
                <form className="grid gap-4 p-6 sm:grid-cols-2" onSubmit={submitCandidate}>
                  <Field id="client-job" label="Job" required>
                    <select required className={SELECT} value={job} onChange={(e) => setJob(e.target.value)}>
                      <option value="">Select job</option>
                      {d.roles.filter((r) => r.status === "open").map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                    </select>
                  </Field>
                  <Field id="client-candidate-name" label="Candidate name" required><Input required value={name} onChange={(e) => setName(e.target.value)} /></Field>
                  <Field id="client-candidate-email" label="Candidate email" required className="sm:col-span-2"><Input type="email" required value={candidateEmail} onChange={(e) => setCandidateEmail(e.target.value)} /></Field>
                  <Field id="client-resume" label="Résumé text" hint="At least 30 characters" required className="sm:col-span-2"><Textarea required minLength={30} rows={6} value={resume} onChange={(e) => setResume(e.target.value)} /></Field>
                  <div className="sm:col-span-2"><Button type="submit" loading={busy}>Submit candidate</Button></div>
                </form>
              </SectionCard>
              <SectionCard title="Submissions" className="lg:col-span-2">
                {d.submissions.length === 0 ? <EmptyState title="Nothing submitted yet." className="py-10" /> : (
                  <ul className="divide-y divide-border">
                    {d.submissions.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-3 px-6 py-3 text-sm">
                        <span className="font-medium">{s.full_name}</span>
                        <Badge variant={s.application_id ? "success" : "warning"}>{s.application_id ? "In pipeline" : "Pending review"}</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </SectionCard>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default ClientAccess;
