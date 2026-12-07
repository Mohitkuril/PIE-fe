import {AppShell} from '@pie/hire/components/ui-kit';
import {officialJobBoards} from '@/utils/job-board-provider';

function Integrations(){return <AppShell subtitle="ATS" title="Hiring integrations" back={{ label: "Back to recruitment", to: "/hire/ats" }}><div className="divide-y divide-border">{officialJobBoards.map(b=><section className="py-5" key={b.id}><h2 className="font-semibold">{b.name} <span className="text-sm text-muted-foreground">· Not connected</span></h2><p className="mt-2 text-sm text-muted-foreground">{b.blocker}</p></section>)}<section className="py-5"><h2 className="font-semibold">Candidate invitations · Not configured</h2><p className="mt-2 text-sm text-muted-foreground">An owned, verified sender domain is required before approved interview invitations can be sent.</p></section></div></AppShell>;}

export default Integrations;
