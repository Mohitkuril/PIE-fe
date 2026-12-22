import { AppShell } from "@pie/hire/components/ui-kit";
import { SectionCard } from "@pie/ui";

function Endpoint({ method, path }: { method: "GET" | "POST"; path: string }) {
  return (
    <code className="flex flex-wrap items-baseline gap-3 rounded-lg border border-border bg-background p-4 text-[13px]">
      <span className={method === "GET" ? "font-bold text-success" : "font-bold text-primary"}>{method}</span>
      <span className="min-w-0 wrap-anywhere text-foreground">{path}</span>
    </code>
  );
}

export default function Contract() {
  return (
    <AppShell
      subtitle="Integration contract"
      title="Scoped integration contract"
      description="Review API permissions, request formats and the integrations awaiting approval."
      back={{ label: "Back to enhancements", to: "/hire/enhancements" }}
    >
      <div className="grid items-start gap-6 text-sm leading-relaxed xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <SectionCard title="Read applications and evidence references">
            <div className="space-y-4 p-(--panel-gutter) text-muted-foreground">
              <Endpoint method="GET" path="/api/v1/hire/public/enhancements?view=applications&page=0&size=20" />
              <p>Use a bearer API key with <code>applications:read</code>. To retrieve separate CV and assessment scores, use <code>view=intelligence</code> with <code>intelligence:read</code>.</p>
              <p>Responses include identifiers and source references. Names, emails, CV contents and transcripts stay private. Missing scores return null (Pending). Each page contains 1–100 rows and the exact total.</p>
            </div>
          </SectionCard>
          <SectionCard title="Human-approved stage action">
            <div className="space-y-4 p-(--panel-gutter) text-muted-foreground">
              <Endpoint method="POST" path="/api/v1/hire/public/enhancements" />
              <p>Stage changes require <code>stages:write</code> and a current staff session in the same organisation. Application validation and owner permissions still apply.</p>
              <pre className="overflow-auto rounded-lg border border-border bg-ink p-4 text-xs leading-6 text-ink-foreground">{`{
  "application": "UUID",
  "stage": "interview | rejected",
  "reason": "Human reason",
  "human_token": "current staff session",
  "approved": true,
  "nonce": "unique UUID",
  "timestamp": "ISO timestamp"
}`}</pre>
              <p>Rejection requires a reason. The timestamp must be within five minutes. Duplicate nonces are rejected.</p>
            </div>
          </SectionCard>
        </div>
        <div className="min-w-0 space-y-6">
          <SectionCard title="Webhook interface" actions={<span className="label-mono text-warning">Not connected</span>}>
            <div className="space-y-4 p-(--panel-gutter) text-muted-foreground">
              <p>Endpoint requests stay disabled until a named partner endpoint, transport, signing secret and human approval are verified.</p>
              <h3 className="font-semibold text-foreground">Proposed envelope</h3>
              <code className="block rounded-lg bg-secondary p-3 text-xs leading-6 wrap-anywhere">event_id, application_id, action, approved_by, approved_at, occurred_at</code>
              <p>Exclude candidate personal data. The HMAC-SHA256 signature must cover the timestamp and raw JSON. Receivers enforce five-minute freshness and event-ID replay protection.</p>
              <p>Activation requires production endpoint allowlisting, delivery-time DNS/IP validation, disabled redirects and durable retry scheduling.</p>
            </div>
          </SectionCard>
          <SectionCard title="MCP" actions={<span className="label-mono text-warning">Approval required</span>}>
            <p className="p-(--panel-gutter) text-muted-foreground">No MCP server is implemented. This API contract needs explicit approval first.</p>
          </SectionCard>
        </div>
      </div>
    </AppShell>
  );
}
