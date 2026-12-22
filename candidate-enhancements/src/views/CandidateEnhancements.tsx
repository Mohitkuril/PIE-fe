import { CandidateEnhancements } from '@/components/bh-candidate';
import { useLocation, useSearchParams } from "react-router-dom";

function Page() {
  const { key } = useLocation();
  const [params] = useSearchParams();
  return <CandidateEnhancements key={key} {...Object.fromEntries(params.entries())} />;
}

export default Page;
