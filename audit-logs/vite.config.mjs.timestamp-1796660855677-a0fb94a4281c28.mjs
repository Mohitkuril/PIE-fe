// vite.config.mjs
import { defineConfig } from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/vite@5.4.21_@types+node@22.19.17_lightningcss@1.33.0/node_modules/vite/dist/node/index.js";
import federation from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/@originjs+vite-plugin-federation@1.4.1/node_modules/@originjs/vite-plugin-federation/dist/index.mjs";
import react from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/@vitejs+plugin-react-swc@3._494488bc8a7769e03f584b63c3be219e/node_modules/@vitejs/plugin-react-swc/index.js";
import tailwindcss from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/@tailwindcss+vite@4.3.5_vit_adf69436db91f851b55d42066613225b/node_modules/@tailwindcss/vite/dist/index.mjs";
import tsconfigPaths from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/vite-tsconfig-paths@5.1.4_t_2969eec1e83baeb969338f0db337af02/node_modules/vite-tsconfig-paths/dist/index.js";
import dotenv from "file:///E:/Projects/PIE-fe/node_modules/.pnpm/dotenv@16.6.1/node_modules/dotenv/lib/main.js";
dotenv.config();
var targetBranch = process.env.TARGET_BRANCH;
var ENVIRONMENT = process.env.ENVIRONMENT = targetBranch === "main" ? "production" : "dev";
var isLocal = process.env.LOCAL_DEV === "1";
var vite_config_default = defineConfig({
  envDir: "..",
  // .env files live in the repo root
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    federation({
      name: "audit-logs",
      filename: "remoteEntry.js",
      exposes: {
        "./pages": "./src/views/index.ts"
      },
      shared: [
        "react",
        "react-dom",
        "react-router-dom",
        "@tanstack/react-query",
        "sonner",
        "@pie/auth",
        "@pie/api-client",
        "@pie/ui"
      ]
    })
  ],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./vitest.setup.mjs"
  },
  build: {
    target: "esnext",
    assetsDir: ""
  },
  server: {
    port: 5201,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcubWpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRTpcXFxcUHJvamVjdHNcXFxcUElFLWZlXFxcXGF1ZGl0LWxvZ3NcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZmlsZW5hbWUgPSBcIkU6XFxcXFByb2plY3RzXFxcXFBJRS1mZVxcXFxhdWRpdC1sb2dzXFxcXHZpdGUuY29uZmlnLm1qc1wiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9pbXBvcnRfbWV0YV91cmwgPSBcImZpbGU6Ly8vRTovUHJvamVjdHMvUElFLWZlL2F1ZGl0LWxvZ3Mvdml0ZS5jb25maWcubWpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCBmZWRlcmF0aW9uIGZyb20gXCJAb3JpZ2luanMvdml0ZS1wbHVnaW4tZmVkZXJhdGlvblwiO1xuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdC1zd2NcIjtcbmltcG9ydCB0YWlsd2luZGNzcyBmcm9tIFwiQHRhaWx3aW5kY3NzL3ZpdGVcIjtcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gXCJ2aXRlLXRzY29uZmlnLXBhdGhzXCI7XG5pbXBvcnQgZG90ZW52IGZyb20gXCJkb3RlbnZcIjtcblxuZG90ZW52LmNvbmZpZygpO1xuY29uc3QgdGFyZ2V0QnJhbmNoID0gcHJvY2Vzcy5lbnYuVEFSR0VUX0JSQU5DSDtcbmNvbnN0IEVOVklST05NRU5UID0gKHByb2Nlc3MuZW52LkVOVklST05NRU5UID0gdGFyZ2V0QnJhbmNoID09PSBcIm1haW5cIiA/IFwicHJvZHVjdGlvblwiIDogXCJkZXZcIik7XG5jb25zdCBkb21haW5TZXBhcmF0b3IgPSBFTlZJUk9OTUVOVCA9PT0gXCJkZXZcIiA/IFwiLVwiIDogXCIuXCI7XG5jb25zdCBpc0xvY2FsID0gcHJvY2Vzcy5lbnYuTE9DQUxfREVWID09PSBcIjFcIjsgLy8gc2V0IGJ5IGBwbnBtIGRldmAgKHNjcmlwdHMvZGV2Lm1qcylcblxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcbiAgZW52RGlyOiBcIi4uXCIsIC8vIC5lbnYgZmlsZXMgbGl2ZSBpbiB0aGUgcmVwbyByb290XG4gIHBsdWdpbnM6IFtcbiAgICByZWFjdCgpLFxuICAgIHRhaWx3aW5kY3NzKCksXG4gICAgdHNjb25maWdQYXRocygpLFxuICAgIGZlZGVyYXRpb24oe1xuICAgICAgbmFtZTogXCJhdWRpdC1sb2dzXCIsXG4gICAgICBmaWxlbmFtZTogXCJyZW1vdGVFbnRyeS5qc1wiLFxuICAgICAgZXhwb3Nlczoge1xuICAgICAgICBcIi4vcGFnZXNcIjogXCIuL3NyYy92aWV3cy9pbmRleC50c1wiLFxuICAgICAgfSxcbiAgICAgIHNoYXJlZDogW1xuICAgICAgICBcInJlYWN0XCIsXG4gICAgICAgIFwicmVhY3QtZG9tXCIsXG4gICAgICAgIFwicmVhY3Qtcm91dGVyLWRvbVwiLFxuICAgICAgICBcIkB0YW5zdGFjay9yZWFjdC1xdWVyeVwiLFxuICAgICAgICBcInNvbm5lclwiLFxuICAgICAgICBcIkBwaWUvYXV0aFwiLFxuICAgICAgICBcIkBwaWUvYXBpLWNsaWVudFwiLFxuICAgICAgICBcIkBwaWUvdWlcIixcbiAgICAgIF0sXG4gICAgfSksXG4gIF0sXG4gIHRlc3Q6IHtcbiAgICBnbG9iYWxzOiB0cnVlLFxuICAgIGVudmlyb25tZW50OiBcImpzZG9tXCIsXG4gICAgc2V0dXBGaWxlczogXCIuL3ZpdGVzdC5zZXR1cC5tanNcIixcbiAgfSxcbiAgYnVpbGQ6IHtcbiAgICB0YXJnZXQ6IFwiZXNuZXh0XCIsXG4gICAgYXNzZXRzRGlyOiBcIlwiLFxuICB9LFxuICBzZXJ2ZXI6IHtcbiAgICBwb3J0OiA1MjAxLFxuICAgIHN0cmljdFBvcnQ6IHRydWUsXG4gICAgcHJveHk6IHtcbiAgICAgIFwiL2FwaVwiOiB7XG4gICAgICAgIHRhcmdldDogXCJodHRwOi8vbG9jYWxob3N0OjgwMDBcIixcbiAgICAgICAgY2hhbmdlT3JpZ2luOiB0cnVlLFxuICAgICAgICBzZWN1cmU6IGZhbHNlLFxuICAgICAgfSxcbiAgICB9LFxuICB9LFxufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiO0FBQW1SLFNBQVMsb0JBQW9CO0FBQ2hULE9BQU8sZ0JBQWdCO0FBQ3ZCLE9BQU8sV0FBVztBQUNsQixPQUFPLGlCQUFpQjtBQUN4QixPQUFPLG1CQUFtQjtBQUMxQixPQUFPLFlBQVk7QUFFbkIsT0FBTyxPQUFPO0FBQ2QsSUFBTSxlQUFlLFFBQVEsSUFBSTtBQUNqQyxJQUFNLGNBQWUsUUFBUSxJQUFJLGNBQWMsaUJBQWlCLFNBQVMsZUFBZTtBQUV4RixJQUFNLFVBQVUsUUFBUSxJQUFJLGNBQWM7QUFFMUMsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsUUFBUTtBQUFBO0FBQUEsRUFDUixTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxXQUFXO0FBQUEsTUFDVCxNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsUUFDUCxXQUFXO0FBQUEsTUFDYjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFBQSxFQUNBLE1BQU07QUFBQSxJQUNKLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLFlBQVk7QUFBQSxFQUNkO0FBQUEsRUFDQSxPQUFPO0FBQUEsSUFDTCxRQUFRO0FBQUEsSUFDUixXQUFXO0FBQUEsRUFDYjtBQUFBLEVBQ0EsUUFBUTtBQUFBLElBQ04sTUFBTTtBQUFBLElBQ04sWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLFFBQ04sUUFBUTtBQUFBLFFBQ1IsY0FBYztBQUFBLFFBQ2QsUUFBUTtBQUFBLE1BQ1Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
