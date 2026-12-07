import { EnhancementWorkspace } from '@/components/bh-workspace';
import { useSearchParams } from "react-router-dom";

function Page() { const { application } = Object.fromEntries(useSearchParams()[0].entries()); return <EnhancementWorkspace initialApplication={application} />; }

export default Page;
