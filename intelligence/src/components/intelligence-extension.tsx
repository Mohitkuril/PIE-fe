import { useQuery } from '@tanstack/react-query';
import { fnBhList } from '@pie/api-client';
import { enabled, limitations } from '@pie/hire/utils/bh-rules';
import { useEnhancementSettings } from './use-enhancement-settings';
export function IntelligenceExtension({ token, application }: { token: string; application: string }) {
  const settings = useEnhancementSettings(token);
  const showEvidence = !!token && enabled(settings.data?.switches, 'B');
  const q = useQuery({
    queryKey: ['bh-integrity', token, application],
    enabled: showEvidence,
    queryFn: () => fnBhList({ data: { token, phase: 'B', application, page: 0, size: 20 } }),
  });
  if (!showEvidence) return null;
  if (q.isError) return <p role="alert">Could not load advisory evidence.</p>;
  return <section className="panel space-y-3 p-(--panel-gutter)"><h2 className="font-display text-lg font-semibold">Advisory evidence, not a verdict</h2><p className="text-sm text-muted-foreground">{limitations}</p><p className="text-sm">Identity verification · Not connected</p>{q.data?.rows.map(r => <article key={r.id} className="border-b border-border py-3"><p className="text-sm font-medium">{r.kind === 'followup' ? 'Optional follow-up' : 'Identity review'}</p><pre className="whitespace-pre-wrap break-words text-xs">{JSON.stringify(r.payload, null, 2)}</pre></article>)}</section>;
}
