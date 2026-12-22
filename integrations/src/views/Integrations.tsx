import { AppShell } from "@pie/hire/components/ui-kit";
import { InkPanel, SectionCard } from "@pie/ui";
import { officialJobBoards } from "@/utils/job-board-provider";

export default function Integrations() {
  return (
    <AppShell subtitle="ATS" title="Hiring integrations" back={{ label: "Back to recruitment", to: "/hire/ats" }}>
      <div className="space-y-6">
        <InkPanel
          eyebrow="Job distribution"
          title="Job board connections"
          description="Check what each provider needs before you can publish an open role."
          className="pb-(--panel-gutter)"
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {officialJobBoards.map(board => (
            <section key={board.id} className="panel space-y-4 p-(--panel-gutter)">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 font-display text-lg font-bold text-primary">
                  {board.name[0]}
                </span>
                <h2 className="font-display text-xl font-semibold tracking-tight">{board.name}</h2>
              </div>
              <p className="label-mono flex items-center gap-2 text-muted-foreground">
                <span className="size-2 rounded-full bg-muted-foreground" /> Not connected
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">{board.blocker}</p>
            </section>
          ))}
        </div>
        <SectionCard title="Candidate invitations" actions={<span className="label-mono text-warning">Not configured</span>}>
          <p className="p-(--panel-gutter) text-sm leading-relaxed text-muted-foreground">
            Verify a domain you own before sending approved interview invitations.
          </p>
        </SectionCard>
      </div>
    </AppShell>
  );
}
