export type LanguageEntry = { id: string; name: string; categories: string[]; mode: "executable" | "editor" | "query"; version: string | null; filename: string };
const categories: Record<string, string> = {
  "Popular programming": "Python|Java|JavaScript|TypeScript|C|C++|C#|Go|Rust|PHP|Ruby|Swift|Kotlin|Dart|Scala|R|MATLAB|Julia|Objective-C|Perl|Lua|Elixir|Erlang|Haskell|Clojure|F#|OCaml|Groovy|Visual Basic .NET|COBOL|Fortran|Assembly|Ada|Pascal|Delphi|Prolog|Smalltalk|Crystal|Nim|Zig|D|V|Odin|Mojo",
  "Web development": "HTML|CSS|SCSS|Sass|Less|JavaScript|TypeScript|JSX|TSX|WebAssembly (WASM)|Elm|Reason|ReScript|Svelte|Vue Single File Components",
  "Backend & enterprise": "Java|C#|Kotlin|Scala|Go|Python|PHP|Ruby|Node.js|TypeScript|Rust|Groovy|Spring-related Java development|ASP.NET|Elixir|Erlang|COBOL",
  "Mobile development": "Swift|Objective-C|Kotlin|Java|Dart|JavaScript|TypeScript|C#|C++|Flutter (Dart)|React Native (JavaScript/TypeScript)",
  "Data science & AI": "Python|R|Julia|MATLAB|Scala|SQL|SAS|Stata|Wolfram Language|Octave|Mojo",
  "Database & queries": "SQL|MySQL SQL|PostgreSQL SQL|Microsoft T-SQL|PL/SQL|PL/pgSQL|SQLite SQL|MongoDB Query Language|Cassandra CQL|GraphQL|SPARQL|Cypher|HiveQL|Pig Latin|Redis commands|Elasticsearch Query DSL",
  "DevOps & infrastructure": "Bash|Shell Script|PowerShell|Batch|YAML|HCL (Terraform)|Dockerfile|Ansible|Nix|Jsonnet|Dhall|CUE|Rego",
  "Scripting & automation": "Python|JavaScript|TypeScript|Bash|PowerShell|Perl|Ruby|Lua|AutoHotkey|VBA|VBScript|Tcl|AWK|Groovy",
  "Blockchain": "Solidity|Vyper|Move|Rust|Cairo|Clarity|Yul",
  "Game development": "C#|C++|GDScript|Lua|HLSL|GLSL|ShaderLab|WGSL",
  "Statistics & business": "SAS|R|SPSS Syntax|VBA|DAX|Power Query M|MATLAB|Wolfram Language",
};
export const LANGUAGE_CATEGORIES = Object.keys(categories);
const extensions: Record<string,string> = {JavaScript:"js",TypeScript:"ts",Python:"py",Java:"java",C:"c","C++":"cpp","C#":"cs",Go:"go",Rust:"rs",SQL:"sql",HTML:"html",CSS:"css",Ruby:"rb",PHP:"php",Swift:"swift",Kotlin:"kt",Dart:"dart",Bash:"sh",YAML:"yaml"};
export const LANGUAGE_LIBRARY: LanguageEntry[] = Object.entries(categories).reduce<LanguageEntry[]>((all,[category,names]) => {
  for(const name of names.split("|")) {
    const existing=all.find((l)=>l.name===name);
    if(existing) {existing.categories.push(category);continue;}
    all.push({id:name.toLowerCase().replace(/\+/g,"plus").replace(/#/g,"sharp").replace(/[^a-z0-9]+/g,"-").replace(/-$/,""),name,categories:[category],mode:name==="JavaScript"?"executable":category==="Database & queries"||name==="SQL"?"query":"editor",version:name==="JavaScript"?"QuickJS · isolated ECMAScript":null,filename:`solution.${extensions[name]??"txt"}`});
  }
  return all;
},[]);
export function languageById(id: string) {return LANGUAGE_LIBRARY.find((l)=>l.id===id);}
export function starterForLanguage(id: string) {
  return id==="javascript"?"function solve(input) {\n  // Return the result\n}\n":id==="python"?"def solve(input):\n    # Return the result\n    pass\n":id==="java"?"class Solution {\n    // Implement the requested solution\n}\n":id==="cpp"?"#include <iostream>\n// Implement the requested solution\n":"// Implement the requested solution\n";
}