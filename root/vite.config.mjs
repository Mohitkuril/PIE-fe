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
const isLocal = process.env.LOCAL_DEV === "1";

export default defineConfig({
  envDir: "..",
  define: {
    "import.meta.env.VITE_ENABLE_VERCEL_ANALYTICS": JSON.stringify(
      process.env.VITE_ENABLE_VERCEL_ANALYTICS ?? String(process.env.VERCEL === "1"),
    ),
  },
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    federation({
      name: "router",
      filename: "remoteEntry.js",
      exposes: {
        "./DefaultLayout": "./src/layout/DefaultLayout",
        "./AdminLayout": "./src/layout/AdminLayout",
        "./SuperAdminLayout": "./src/layout/SuperAdminLayout",
        "./UserLayout": "./src/layout/UserLayout",
        "./HireWorkspaceLayout": "./src/layout/HireWorkspaceLayout",
        "./SidebarNav": "./src/layout/nav/SidebarNav",
        "./HireMenu": "./src/store/hireNav.ts",
        "./QueryClient": "./src/store/queryClient.ts",
        "./RemotePage": "./src/components/RemotePage",
        "./Theme": "./src/theme.ts",
      },
      remotes: {
        auth: isLocal ? "http://localhost:5174/remoteEntry.js" : "/remotes/auth/remoteEntry.js",
        dashboard: isLocal ? "http://localhost:5177/remoteEntry.js" : "/remotes/dashboard/remoteEntry.js",
        "job-descriptions": isLocal ? "http://localhost:5178/remoteEntry.js" : "/remotes/job-descriptions/remoteEntry.js",
        candidates: isLocal ? "http://localhost:5179/remoteEntry.js" : "/remotes/candidates/remoteEntry.js",
        "cv-analysis": isLocal ? "http://localhost:5180/remoteEntry.js" : "/remotes/cv-analysis/remoteEntry.js",
        compare: isLocal ? "http://localhost:5181/remoteEntry.js" : "/remotes/compare/remoteEntry.js",
        "hire-dashboard": isLocal ? "http://localhost:5182/remoteEntry.js" : "/remotes/hire-dashboard/remoteEntry.js",
        ats: isLocal ? "http://localhost:5183/remoteEntry.js" : "/remotes/ats/remoteEntry.js",
        intelligence: isLocal ? "http://localhost:5184/remoteEntry.js" : "/remotes/intelligence/remoteEntry.js",
        c2h: isLocal ? "http://localhost:5185/remoteEntry.js" : "/remotes/c2h/remoteEntry.js",
        enhancements: isLocal ? "http://localhost:5186/remoteEntry.js" : "/remotes/enhancements/remoteEntry.js",
        "candidate-enhancements": isLocal ? "http://localhost:5187/remoteEntry.js" : "/remotes/candidate-enhancements/remoteEntry.js",
        integrations: isLocal ? "http://localhost:5188/remoteEntry.js" : "/remotes/integrations/remoteEntry.js",
        "enhancement-api": isLocal ? "http://localhost:5189/remoteEntry.js" : "/remotes/enhancement-api/remoteEntry.js",
        "team-management": isLocal ? "http://localhost:5190/remoteEntry.js" : "/remotes/team-management/remoteEntry.js",
        credits: isLocal ? "http://localhost:5191/remoteEntry.js" : "/remotes/credits/remoteEntry.js",
        invitations: isLocal ? "http://localhost:5192/remoteEntry.js" : "/remotes/invitations/remoteEntry.js",
        subscriptions: isLocal ? "http://localhost:5193/remoteEntry.js" : "/remotes/subscriptions/remoteEntry.js",
        settings: isLocal ? "http://localhost:5194/remoteEntry.js" : "/remotes/settings/remoteEntry.js",
        "hire-admin": isLocal ? "http://localhost:5195/remoteEntry.js" : "/remotes/hire-admin/remoteEntry.js",
        "platform-dashboard": isLocal ? "http://localhost:5196/remoteEntry.js" : "/remotes/platform-dashboard/remoteEntry.js",
        admins: isLocal ? "http://localhost:5197/remoteEntry.js" : "/remotes/admins/remoteEntry.js",
        analytics: isLocal ? "http://localhost:5198/remoteEntry.js" : "/remotes/analytics/remoteEntry.js",
        "global-database": isLocal ? "http://localhost:5199/remoteEntry.js" : "/remotes/global-database/remoteEntry.js",
        features: isLocal ? "http://localhost:5200/remoteEntry.js" : "/remotes/features/remoteEntry.js",
        "audit-logs": isLocal ? "http://localhost:5201/remoteEntry.js" : "/remotes/audit-logs/remoteEntry.js",
        "hire-public": isLocal ? "http://localhost:5202/remoteEntry.js" : "/remotes/hire-public/remoteEntry.js",
        website: isLocal ? "http://localhost:5203/remoteEntry.js" : "/remotes/website/remoteEntry.js",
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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/[/\\]node_modules[/\\](date-fns|react-day-picker)[/\\]/.test(id)) return "calendar";
          if (/[/\\]node_modules[/\\]embla-carousel[/\\]/.test(id)) return "carousel";
        },
      },
    },
  },
  server: {
    port: 5173,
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
