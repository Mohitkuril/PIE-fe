import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@pie/hire/components/ui-kit";
import { readSession } from "@pie/hire/utils/session-client";
import { fnIntelligenceAccess, fnIntelligenceToggle } from "@pie/api-client";
import { Link } from "react-router-dom";
import { Button, ConfirmModal, Switch } from "@pie/ui";

export function IntelligenceAccessPage() {
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<boolean | null>(null);
  const qc = useQueryClient();
  const toggle = fnIntelligenceToggle;
  useEffect(() => { setToken(readSession()?.token ?? ""); }, []);
  const a = useQuery({ queryKey: ["intelligence-access", token], enabled: !!token, queryFn: () => fnIntelligenceAccess({ data: { token } }) });

  const confirmToggle = async () => {
    if (pending === null) return;
    setBusy(true);
    setError("");
    try {
      await toggle({ data: { token, enabled: pending } });
      await qc.invalidateQueries({ queryKey: ["intelligence-access"] });
      await qc.invalidateQueries({ queryKey: ["intelligence"] });
      setPending(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell subtitle="ATS" title="Candidate Intelligence access" description="Manage recruiter access for your organisation." back={{ label: "Back to ATS", to: "/hire/ats" }}>
      {!token ? (
        <Button compact asChild><Link to="/">Sign in</Link></Button>
      ) : a.isError ? (
        <p role="alert">{a.error.message}</p>
      ) : a.data && !a.data.canManage ? (
        <p role="alert">Organisation administrator access required.</p>
      ) : a.data ? (
        <section className="panel space-y-5 p-(--panel-gutter)">
          <h2 className="font-display text-2xl font-semibold tracking-tight">{a.data.organization}</h2>
          <div className="flex items-center gap-3 border-y border-border py-4 font-medium">
            <Switch
              compact
              aria-label="Enable Candidate Intelligence"
              checked={a.data.enabled}
              disabled={busy}
              onCheckedChange={(enabled) => setPending(enabled)}
            />
            <span>{a.data.enabled ? "Enabled" : "Off"}</span>
          </div>
          {a.data.enabled && (
            <Button compact asChild variant="outline">
              <Link to="/hire/ats/intelligence">Open Candidate Intelligence</Link>
            </Button>
          )}
          {error && <p role="alert" className="text-destructive-text">{error}</p>}
          <ConfirmModal
            isOpen={pending !== null}
            onClose={() => setPending(null)}
            onConfirm={confirmToggle}
            isLoading={busy}
            isDestructive={pending === false}
            title={`${pending ? "Enable" : "Disable"} Candidate Intelligence for ${a.data.organization}?`}
            description={pending
              ? "Recruiters in this organisation will be able to use Candidate Intelligence."
              : "Recruiters in this organisation will lose access to Candidate Intelligence."}
            confirmText={pending ? "Enable" : "Disable"}
          />
        </section>
      ) : (
        <p>Loading access…</p>
      )}
    </AppShell>
  );
}
