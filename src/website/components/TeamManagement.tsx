import { Users, Plus, Shield, UserCog, Eye } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

const team = [
  { name: "You",          role: "Workspace owner", initials: "Y",  perms: "Owner",     color: "from-slate-500/40 to-slate-500/0" },
  { name: "Anika R.",     role: "Tech recruiter",  initials: "AR", perms: "Admin",     color: "from-blue-500/40 to-blue-500/0" },
  { name: "Marcus L.",    role: "Engineering Mgr", initials: "ML", perms: "Reviewer",  color: "from-emerald-500/40 to-emerald-500/0" },
  { name: "Sofía G.",     role: "TA Lead",         initials: "SG", perms: "Reviewer",  color: "from-amber-500/40 to-amber-500/0" },
  { name: "Kenji T.",     role: "Hiring Mgr",      initials: "KT", perms: "Viewer",    color: "from-pink-500/40 to-pink-500/0" },
];

const permIcon: Record<string, typeof Shield> = {
  Owner: Shield,
  Admin: UserCog,
  Reviewer: UserCog,
  Viewer: Eye,
};

export default function TeamManagement() {
  return (
    <section id="team" className="relative border-t border-[hsl(var(--border))] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <div>
            <Badge variant="outline" className="font-mono text-[11px] uppercase tracking-widest">
              Team workspace
            </Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              Build a hiring team of five. <br />
              <span className="text-[hsl(var(--muted-foreground))]">Decide together, faster.</span>
            </h2>
            <p className="mt-4 text-[hsl(var(--muted-foreground))]">
              Invite up to five teammates to your workspace — recruiters, hiring
              managers, engineering leads. Assign roles, share shortlists, leave
              evidence-backed comments, and reach a consensus without the chaos
              of inboxes and spreadsheets.
            </p>

            <ul className="mt-8 space-y-3">
              {[
                "Role-based permissions: Owner, Admin, Reviewer, Viewer",
                "Shared candidate pipelines with real-time scoring",
                "Comment threads anchored to specific dimensions",
                "Audit trail of every decision and override",
              ].map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[hsl(var(--info))]" />
                  <span className="text-[hsl(var(--foreground))]">{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex gap-3">
              <Button>
                <Plus className="h-4 w-4" />
                Invite teammates
              </Button>
              <Button variant="outline">Configure roles</Button>
            </div>
          </div>

          <Card className="pie-gradient-border">
            <CardContent className="p-0">
              <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-6 py-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  <span className="text-sm font-semibold">Acme Hiring Pod</span>
                </div>
                <Badge variant="muted" className="font-mono">5 / 5 seats</Badge>
              </div>

              <ul className="divide-y divide-[hsl(var(--border))]">
                {team.map((m, i) => {
                  const Icon = permIcon[m.perms];
                  return (
                    <li
                      key={m.name}
                      className="pie-anim-fade-in flex items-center gap-4 px-6 py-4"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br font-mono text-sm font-semibold ${m.color}`}>
                        {m.initials}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{m.name}</div>
                        <div className="text-xs text-[hsl(var(--muted-foreground))]">{m.role}</div>
                      </div>
                      <div className="flex items-center gap-1.5 rounded-full border border-[hsl(var(--border))] px-2.5 py-1 text-xs">
                        <Icon className="h-3 w-3" />
                        {m.perms}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.4)] px-6 py-3">
                <div className="flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
                  <span className="font-mono">activity • last 24h</span>
                  <span>27 evaluations · 14 comments · 3 hires</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
