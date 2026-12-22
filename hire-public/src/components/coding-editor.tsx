import { useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { Play, RotateCcw, Trash2, Terminal, Loader2 } from "lucide-react";
import { executeJavaScript, type CodingTest } from "@/utils/coding-runtime";
import { languages } from "@codemirror/language-data";
import { languageById } from "@pie/hire/utils/language-library";
import type { Extension } from "@codemirror/state";
import { useEffect } from "react";
import { Button, useTheme } from "@pie/ui";

export default function CodingEditor({ code, onChange, starter, functionName, tests, onResults, onKeyDown, approvedLanguages = ["javascript"], selectedLanguage = "javascript", onLanguageChange, editorOnly = false, onObservation }: { code: string; onChange: (v: string) => void; starter: string; functionName: string; tests: CodingTest[]; onResults: (v: {passed:number;total:number;details:string}) => void; onKeyDown: (e: React.KeyboardEvent) => void; approvedLanguages?: string[]; selectedLanguage?:string; onLanguageChange?:(id:string)=>void;editorOnly?:boolean;onObservation?:(kind:string,detail:string)=>void }) {
  const [busy, setBusy] = useState(false);
  const { resolvedTheme } = useTheme();
  const [syntax,setSyntax]=useState<Extension[]>([javascript()]);
  const language=languageById(selectedLanguage);
  useEffect(()=>{let active=true;const match=languages.find(l=>l.name.toLowerCase()===language?.name.toLowerCase()||l.alias.some(a=>a.toLowerCase()===language?.name.toLowerCase()));if(match)void match.load().then(s=>{if(active)setSyntax([s]);});else setSyntax([]);return()=>{active=false;};},[language?.name]);
  const [output, setOutput] = useState("");
  const [tab, setTab] = useState("output");
  async function run() {
    setBusy(true);
    setTab("output");
    try {
      const result = await executeJavaScript(code, functionName || "solve", tests);
      onResults(result);
      setOutput(result.details || "Execution completed.");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Execution failed";
      setOutput(message);
      onResults({ passed: 0, total: tests.length, details: message });
    } finally { setBusy(false); }
  }
  return <section className="panel min-w-0 overflow-hidden" aria-label="Coding workspace">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <select aria-label="Code language" value={selectedLanguage} onChange={e=>onLanguageChange?.(e.target.value)} className="h-9 max-w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-primary">{approvedLanguages.map(id=><option key={id} value={id}>{languageById(id)?.name??id}</option>)}</select>
        <span className="text-xs font-mono text-muted-foreground [overflow-wrap:anywhere]">{language?.filename} · {editorOnly?"Editor review · execution unavailable":language?.version}</span>
      </div>
      <div className="flex items-center gap-1">
        <Button compact size="icon" variant="ghost" title="Reset code" aria-label="Reset code" onClick={() => onChange(starter)}><RotateCcw className="size-4" /></Button>
        <Button compact size="icon" variant="ghost" title="Clear code" aria-label="Clear code" onClick={() => onChange("")}><Trash2 className="size-4" /></Button>
        <Button size="sm" disabled={editorOnly || selectedLanguage!=="javascript" || busy || !code.trim()} onClick={() => {onObservation?.("codeRun","Candidate ran sample tests; final tests are checked on the server.");void run();}}>{busy ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}Run code</Button>
      </div>
    </div>
    <div onKeyDown={onKeyDown} onPaste={e=>onObservation?.("codePaste",`Pasted ${e.clipboardData.getData("text").length} characters into code.`)} onCopy={()=>onObservation?.("codeCopy","Copied from coding editor.")}><CodeMirror theme={resolvedTheme} value={code} extensions={syntax} height="340px" onChange={value=>{if(value.length-code.length>=120)onObservation?.("largeCodeInsertion",`${value.length-code.length} characters inserted together; paste, autocomplete, and editor commands can cause this.`);onChange(value);}} basicSetup={{lineNumbers:true,tabSize:2,foldGutter:true}} /></div>
    <div role="group" aria-label="Code results" className="flex flex-wrap items-center gap-2 border-y border-border px-3 py-2">
      <Terminal className="size-4 text-muted-foreground" aria-hidden="true" />
      <Button compact variant={tab === "output" ? "secondary" : "ghost"} aria-pressed={tab === "output"} size="sm" onClick={() => setTab("output")}>Output</Button>
      <Button compact variant={tab === "tests" ? "secondary" : "ghost"} aria-pressed={tab === "tests"} size="sm" onClick={() => setTab("tests")}>Test cases</Button>
    </div>
    <pre className="min-h-32 max-h-64 overflow-auto bg-background p-3 text-xs font-mono text-foreground">{tab === "output" ? output || "$ Ready" : tests.map((t,i) => `Sample ${i+1}\nInput: ${JSON.stringify(t.args)}\nExpected: ${JSON.stringify(t.expected)}`).join("\n\n")}</pre>
  </section>;
}
