import { build } from "vite";
import react from "@vitejs/plugin-react-swc";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL(".", import.meta.url));

// Direct homepage visits skip the session, router and federation runtime.
// In-app navigation continues to use the regular website remote.
export async function buildPublic(dist) {
  const server = path.join(root, "node_modules/.cache/pie-public-server");
  const options = () => ({
    root, configFile: false, logLevel: "warn", plugins: [react()],
    resolve: {
      alias: { "@pie/ui": path.resolve(root, "../packages/ui/src/public.ts"), "@": path.join(root, "src") },
      dedupe: ["react", "react-dom"],
    },
  });
  await build({
    ...options(),
    ssr: { noExternal: true, external: ["react", "react-dom", "lucide-react"] },
    build: {
      ssr: path.join(root, "src/public-server.tsx"), outDir: server,
      rollupOptions: { output: { entryFileNames: "render.mjs" } },
    },
  });
  const { render } = await import(pathToFileURL(path.join(server, "render.mjs")).href);
  const markup = render();
  const result = await build({
    ...options(), base: "/landing/",
    build: {
      target: "es2022", outDir: path.join(dist, "landing"), assetsDir: "",
      rollupOptions: { input: path.join(root, "src/public-client.tsx") },
    },
  });
  const entry = result.output.find(chunk => chunk.isEntry);
  return { markup, client: "/landing/" + entry.fileName };
}
