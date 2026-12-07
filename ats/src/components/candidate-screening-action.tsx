import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { fnScreenSavedCandidate } from '@pie/api-client';
import { toast } from 'sonner';
import { inputCls } from '@pie/hire/components/ats-ui';
import { Button } from "@pie/ui";

export function CandidateScreeningAction({ token, candidate, roles }: {
  token: string; candidate: { id: string; resume_text: string; resume_name: string };
  roles: Array<{ id: string; title: string }>;
}) {
  const [open, setOpen] = useState(false);
  const [job, setJob] = useState('');
  const [busy, setBusy] = useState(false);
  const screen = fnScreenSavedCandidate;
  const qc = useQueryClient();
  async function run() {
    if (!job || candidate.resume_text.trim().length < 30) return;
    setBusy(true);
    try {
      await screen({ data: { token, role_id: job, candidate_id: candidate.id } });
      await Promise.all(['applications', 'candidate-applications', 'ats-cand', 'job-screenings', 'ats-dash'].map(key => qc.invalidateQueries({ queryKey: [key] })));
      toast.success('Score and screening report saved');
      setOpen(false);
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Could not screen CV'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-3"><Button compact variant="outline" onClick={() => setOpen(!open)}>Run AI screening against a job</Button>{open && <div className="space-y-3">
    <label className="block text-sm">Job<select className={inputCls} value={job} onChange={e => setJob(e.target.value)}><option value="">Select a job</option>{roles.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}</select></label>
    {candidate.resume_text.trim().length < 30 && <p className="text-sm text-muted-foreground">Upload this candidate’s CV in the selected job’s CV screening section first.</p>}
    <Button compact disabled={busy || !job || candidate.resume_text.trim().length < 30} onClick={() => void run()}>{busy ? 'Screening and saving…' : 'Screen saved CV'}</Button>
  </div>}</div>;
}