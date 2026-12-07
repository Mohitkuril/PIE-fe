import { newQuickJSWASMModuleFromVariant } from "quickjs-emscripten";
import variant from "@jitl/quickjs-singlefile-browser-release-sync";

export type CodingTest = { args: unknown[]; expected: unknown };
export async function executeJavaScript(code: string, name: string, tests: CodingTest[]) {
  if (!/^[a-zA-Z_$][\w$]*$/.test(name)) throw new Error("Invalid solution function name");
  const engine = await newQuickJSWASMModuleFromVariant(variant);
  const runtime = engine.newRuntime();
  runtime.setMemoryLimit(32 * 1024 * 1024);
  runtime.setMaxStackSize(1024 * 1024);
  const deadline = Date.now() + 2000;
  runtime.setInterruptHandler(() => Date.now() > deadline);
  const context = runtime.newContext();
  try {
    const result = context.evalCode(`const __logs=[];const console={log:(...a)=>__logs.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '))};\n${code}\nconst __results=${JSON.stringify(tests)}.map((t,i)=>{try{const got=${name}(...t.args);return {index:i+1,passed:JSON.stringify(got)===JSON.stringify(t.expected),got,expected:t.expected}}catch(e){return {index:i+1,passed:false,error:String(e)}}});JSON.stringify({logs:__logs,results:__results});`);
    if (result.error) {
      const error = context.dump(result.error);
      result.error.dispose();
      throw new Error(String(error?.message ?? error));
    }
    const handle = (result as { value?: { dispose: () => void } & object }).value;
    if (!handle) throw new Error("QuickJS produced no result");
    const output = JSON.parse(context.dump(handle as never)) as { logs: string[]; results: Array<{ index: number; passed: boolean; got?: unknown; expected?: unknown; error?: string }> };
    handle.dispose();
    return { passed: output.results.filter((t) => t.passed).length, total: tests.length, details: [...output.logs, ...output.results.map((t) => `Test ${t.index}: ${t.passed ? "PASS" : "FAIL"} ${t.error ?? `→ got ${JSON.stringify(t.got)}, expected ${JSON.stringify(t.expected)}`}`)].join("\n") };
  } finally {
    context.dispose();
    runtime.dispose();
  }
}