import { useMemo } from "react";
import { analyseJdPhrase, type PhraseAnalysis } from "@/utils/jd-phrase";

export function useJdPhraseAnalysis(phrase: string, jd: string): PhraseAnalysis {
  return useMemo(() => analyseJdPhrase(phrase, jd), [phrase, jd]);
}
