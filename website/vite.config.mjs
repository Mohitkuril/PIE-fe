import { defineConfig } from "vite";
import federation from "@originjs/vite-plugin-federation";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import dotenv from "dotenv";

dotenv.config();
const targetBranch = process.env.TARGET_BRANCH;
const ENVIRONMENT = (process.env.ENVIRONMENT = targetBranch === "main" ? "production" : "dev");
const domainSeparator = ENVIRONMENT === "dev" ? "-" : ".";

export default defineConfig({
  envDir: "..",
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    federation({
      name: "website",
      filename: "remoteEntry.js",
      exposes: {
        "./pages": "./src/views/index.ts",
        "./old": "./src/old-website/index.ts",
      },
      shared: [
        "react",
        "react-dom",
        "react-router-dom",
        "@tanstack/react-query",
        "sonner",
        "@pie/auth",
        "@pie/api-client",
        "@pie/ui",
      ],
    }),
  ],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./vitest.setup.mjs",
  },
  build: {
    target: "esnext",
    assetsDir: "",
  },
  server: {
    port: 5203,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
