import { describe, expect, it } from "vitest";
import { executeJavaScript } from "./coding-runtime";
describe("isolated coding execution", () => {
  it("executes actual test cases", async () => expect((await executeJavaScript("function solve(a,b){return a+b}", "solve", [{args:[2,3],expected:5}])).passed).toBe(1));
  it("does not expose browser or server globals", async () => expect((await executeJavaScript("function solve(){return typeof window + ':' + typeof process + ':' + typeof fetch}", "solve", [{args:[],expected:"undefined:undefined:undefined"}])).passed).toBe(1));
  it("interrupts infinite loops", async () => { await expect(executeJavaScript("function solve(){while(true){}}", "solve", [{args:[],expected:1}])).rejects.toThrow(); });
});