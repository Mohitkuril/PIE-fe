import { useQuery } from '@tanstack/react-query';
import { hireLink } from "@pie/hire/utils/hire-link";
import { fnBhCandidate } from '@pie/api-client';
import { enabled, phases, type Phase } from '@pie/hire/utils/bh-rules';
import { Link } from "react-router-dom";
import { useEnhancementSettings } from './use-enhancement-settings';

export function EnhancementLink({ token, application, attempt }: { token?: string | undefined; application?: string | undefined; attempt?: string | undefined }) {
  const q = useEnhancementSettings(token);
  const candidate = useQuery({ queryKey: ['bh-attempt-link', attempt], enabled: !!attempt, retry: false, queryFn: () => fnBhCandidate({ data: { attempt, phase: 'B' } }) });
  if (attempt && candidate.data) return <Link to={hireLink("/hire/candidate-enhancements", {  attempt, phase: 'B'  })} className="text-sm text-primary underline">Optional follow-up evidence</Link>;
  if (!token || !q.data || !Object.keys(phases).some(p => enabled(q.data.switches, p as Phase))) return null;
  return <Link to={hireLink("/hire/enhancements", {  application  })} className="text-sm text-primary underline">Enhancements</Link>;
}
