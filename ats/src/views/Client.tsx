import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@pie/hire/components/ui-kit";
import { readSession } from "@pie/hire/utils/session-client";
import { fnClientProfile, fnSaveClientProfile, fnCreateClientAccount, fnReviewClientSubmission } from "@pie/api-client";
import { inputCls } from "@pie/hire/components/ats-ui";
import { toast } from "sonner";
import { Link, useParams } from "react-router-dom";
import { Button, ConfirmModal } from "@pie/ui";

type Profile = { website: string; address: string; country: string; location: string; company_size: string; contract_terms: string; payment_terms: string; active: boolean; contacts: { name: string; email: string; phone: string; role: string }[] };
const blank: Profile = { website: "", address: "", country: "", location: "", company_size: "", contract_terms: "", payment_terms: "", active: true, contacts: [] };

function ClientProfile() {
  const { id } = useParams();
  const [token, setToken] = useState("");
  useEffect(() => setToken(readSession()?.token ?? ""), []);
  const q = useQuery({ queryKey: ["client-profile", token, id], enabled: !!token, queryFn: () => fnClientProfile({ data: { token, id } }) });
  const save = fnSaveClientProfile;
  const create = fnCreateClientAccount;
  const review = fnReviewClientSubmission;
  const [profile, setProfile] = useState<Profile>(blank);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingAttach, setPendingAttach] = useState<{ id: string; candidateId: string; name: string } | null>(null);
  useEffect(() => { if (q.data) setProfile({ ...blank, ...q.data.client.profile as Partial<Profile> }); }, [q.data]);
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); await q.refetch(); toast.success("Saved"); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not save"); }
    finally { setBusy(false); }
  }
  return (
    <AppShell subtitle="ATS" title={q.data?.client.name ?? "Client"} back={{ label: "Back to recruitment", to: "/hire/ats?view=clients" }}>
      {q.isError ? <p className="text-destructive-text py-6">Client workspace unavailable</p> : q.data && (
        <div className="space-y-8">
          <form className="panel grid gap-4 p-(--panel-gutter) sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void run(async () => { await save({ data: { token, id, profile } }); }); }}>
            {(["website", "address", "country", "location", "company_size", "contract_terms", "payment_terms"] as const).map((k) => (
              <label key={k} className="grid min-w-0 gap-1.5 text-sm capitalize">{k.replace(/_/g, " ")}<input className={inputCls} value={profile[k]} onChange={(e) => setProfile({ ...profile, [k]: e.target.value })} /></label>
            ))}
            <label className="flex gap-2 text-sm items-center"><input type="checkbox" checked={profile.active} onChange={(e) => setProfile({ ...profile, active: e.target.checked })} />Active client</label>
            <div className="sm:col-span-2 space-y-3">
              <h2 className="font-semibold">Contacts</h2>
              {profile.contacts.map((c, i) => (
                <div key={i} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {(["name", "email", "phone", "role"] as const).map((k) => (
                    <label className="grid min-w-0 gap-1.5 text-sm capitalize" key={k}>{k}<input className={inputCls} value={c[k]} onChange={(e) => setProfile({ ...profile, contacts: profile.contacts.map((r, j) => j === i ? { ...r, [k]: e.target.value } : r) })} /></label>
                  ))}
                </div>
              ))}
              <Button compact type="button" variant="outline" onClick={() => setProfile({ ...profile, contacts: [...profile.contacts, { name: "", email: "", phone: "", role: "" }] })}>Add contact</Button>
            </div>
            <Button compact disabled={busy} type="submit">Save client profile</Button>
          </form>
          <section className="panel space-y-4 p-(--panel-gutter)">
            <h2 className="font-display text-xl font-semibold tracking-tight">Client access</h2>
            <Link to="/hire/client-access" className="text-primary underline text-sm">Client sign-in page</Link>
            {q.data.accounts.map((a) => <p key={a.id} className="text-sm">{a.full_name} · {a.email} · {a.is_active ? "Active" : "Suspended"}</p>)}
            <form className="grid items-center gap-3 xl:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); void run(async () => { const r = await create({ data: { token, id, email, name } }); setCode(r.code); }); }}>
              <input aria-label="Client account name" required placeholder="Contact name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
              <input aria-label="Client account email" type="email" required placeholder="Contact email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
              <Button compact disabled={busy} type="submit">Create private client account</Button>
            </form>
            {code && (
              <div className="rounded-lg border border-border bg-secondary p-4">
                <p className="text-sm">Private code · shown once</p>
                <code className="break-all">{code}</code>
                <Button compact variant="ghost" onClick={() => setCode("")}>Dismiss</Button>
              </div>
            )}
          </section>
          <section className="panel space-y-4 p-(--panel-gutter)">
            <h2 className="font-display text-xl font-semibold tracking-tight">Client submissions</h2>
            {q.data.submissions.map((s) => (
              <div key={s.id} className="flex flex-wrap justify-between gap-3 text-sm border-b border-border py-3">
                <span>{s.full_name} · {s.application_id ? "Accepted" : "Pending review"}</span>
                {!s.application_id && (
                  <Button compact disabled={busy} size="sm" variant="outline" onClick={() => run(async () => {
                    const r = await review({ data: { token, id: s.id } });
                    if (r.duplicates.length) {
                      const candidate = r.duplicates[0];
                      if (candidate) setPendingAttach({ id: s.id, candidateId: candidate.id, name: candidate.full_name });
                    }
                  })}>Screen and review submission</Button>
                )}
              </div>
            ))}
          </section>
          <ConfirmModal
            isOpen={!!pendingAttach}
            onClose={() => setPendingAttach(null)}
            onConfirm={() => pendingAttach && run(async () => { await review({ data: { token, id: pendingAttach.id, candidate_id: pendingAttach.candidateId } }); }).finally(() => setPendingAttach(null))}
            isLoading={busy}
            isDestructive={false}
            title={`Attach to existing candidate ${pendingAttach?.name ?? ""}?`}
            description="This submission will be linked to the candidate already on file."
            confirmText="Attach"
          />
        </div>
      )}
    </AppShell>
  );
}

export default ClientProfile;
