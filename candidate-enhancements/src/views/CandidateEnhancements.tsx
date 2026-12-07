import { CandidateEnhancements } from '@/components/bh-candidate';
import { useSearchParams } from "react-router-dom";

function Page() { return <CandidateEnhancements {...Object.fromEntries(useSearchParams()[0].entries())} />; }

export default Page;
