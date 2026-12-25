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
var vite_config_default = defineConfig({
  envDir: "..",
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    federation({
      name: "features",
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
    port: 5200,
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcubWpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiRTpcXFxcUHJvamVjdHNcXFxcUElFLWZlXFxcXGZlYXR1cmVzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJFOlxcXFxQcm9qZWN0c1xcXFxQSUUtZmVcXFxcZmVhdHVyZXNcXFxcdml0ZS5jb25maWcubWpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9FOi9Qcm9qZWN0cy9QSUUtZmUvZmVhdHVyZXMvdml0ZS5jb25maWcubWpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCBmZWRlcmF0aW9uIGZyb20gXCJAb3JpZ2luanMvdml0ZS1wbHVnaW4tZmVkZXJhdGlvblwiO1xuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdC1zd2NcIjtcbmltcG9ydCB0YWlsd2luZGNzcyBmcm9tIFwiQHRhaWx3aW5kY3NzL3ZpdGVcIjtcbmltcG9ydCB0c2NvbmZpZ1BhdGhzIGZyb20gXCJ2aXRlLXRzY29uZmlnLXBhdGhzXCI7XG5pbXBvcnQgZG90ZW52IGZyb20gXCJkb3RlbnZcIjtcblxuZG90ZW52LmNvbmZpZygpO1xuY29uc3QgdGFyZ2V0QnJhbmNoID0gcHJvY2Vzcy5lbnYuVEFSR0VUX0JSQU5DSDtcbmNvbnN0IEVOVklST05NRU5UID0gKHByb2Nlc3MuZW52LkVOVklST05NRU5UID0gdGFyZ2V0QnJhbmNoID09PSBcIm1haW5cIiA/IFwicHJvZHVjdGlvblwiIDogXCJkZXZcIik7XG5jb25zdCBkb21haW5TZXBhcmF0b3IgPSBFTlZJUk9OTUVOVCA9PT0gXCJkZXZcIiA/IFwiLVwiIDogXCIuXCI7XG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIGVudkRpcjogXCIuLlwiLFxuICBwbHVnaW5zOiBbXG4gICAgcmVhY3QoKSxcbiAgICB0YWlsd2luZGNzcygpLFxuICAgIHRzY29uZmlnUGF0aHMoKSxcbiAgICBmZWRlcmF0aW9uKHtcbiAgICAgIG5hbWU6IFwiZmVhdHVyZXNcIixcbiAgICAgIGZpbGVuYW1lOiBcInJlbW90ZUVudHJ5LmpzXCIsXG4gICAgICBleHBvc2VzOiB7XG4gICAgICAgIFwiLi9wYWdlc1wiOiBcIi4vc3JjL3ZpZXdzL2luZGV4LnRzXCIsXG4gICAgICB9LFxuICAgICAgc2hhcmVkOiBbXG4gICAgICAgIFwicmVhY3RcIixcbiAgICAgICAgXCJyZWFjdC1kb21cIixcbiAgICAgICAgXCJyZWFjdC1yb3V0ZXItZG9tXCIsXG4gICAgICAgIFwiQHRhbnN0YWNrL3JlYWN0LXF1ZXJ5XCIsXG4gICAgICAgIFwic29ubmVyXCIsXG4gICAgICAgIFwiQHBpZS9hdXRoXCIsXG4gICAgICAgIFwiQHBpZS9hcGktY2xpZW50XCIsXG4gICAgICAgIFwiQHBpZS91aVwiLFxuICAgICAgXSxcbiAgICB9KSxcbiAgXSxcbiAgdGVzdDoge1xuICAgIGdsb2JhbHM6IHRydWUsXG4gICAgZW52aXJvbm1lbnQ6IFwianNkb21cIixcbiAgICBzZXR1cEZpbGVzOiBcIi4vdml0ZXN0LnNldHVwLm1qc1wiLFxuICB9LFxuICBidWlsZDoge1xuICAgIHRhcmdldDogXCJlc25leHRcIixcbiAgICBhc3NldHNEaXI6IFwiXCIsXG4gIH0sXG4gIHNlcnZlcjoge1xuICAgIHBvcnQ6IDUyMDAsXG4gICAgc3RyaWN0UG9ydDogdHJ1ZSxcbiAgICBwcm94eToge1xuICAgICAgXCIvYXBpXCI6IHtcbiAgICAgICAgdGFyZ2V0OiBcImh0dHA6Ly9sb2NhbGhvc3Q6ODAwMFwiLFxuICAgICAgICBjaGFuZ2VPcmlnaW46IHRydWUsXG4gICAgICAgIHNlY3VyZTogZmFsc2UsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBNlEsU0FBUyxvQkFBb0I7QUFDMVMsT0FBTyxnQkFBZ0I7QUFDdkIsT0FBTyxXQUFXO0FBQ2xCLE9BQU8saUJBQWlCO0FBQ3hCLE9BQU8sbUJBQW1CO0FBQzFCLE9BQU8sWUFBWTtBQUVuQixPQUFPLE9BQU87QUFDZCxJQUFNLGVBQWUsUUFBUSxJQUFJO0FBQ2pDLElBQU0sY0FBZSxRQUFRLElBQUksY0FBYyxpQkFBaUIsU0FBUyxlQUFlO0FBR3hGLElBQU8sc0JBQVEsYUFBYTtBQUFBLEVBQzFCLFFBQVE7QUFBQSxFQUNSLFNBQVM7QUFBQSxJQUNQLE1BQU07QUFBQSxJQUNOLFlBQVk7QUFBQSxJQUNaLGNBQWM7QUFBQSxJQUNkLFdBQVc7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLFNBQVM7QUFBQSxRQUNQLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRixDQUFDO0FBQUEsRUFDSDtBQUFBLEVBQ0EsTUFBTTtBQUFBLElBQ0osU0FBUztBQUFBLElBQ1QsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLEVBQ2Q7QUFBQSxFQUNBLE9BQU87QUFBQSxJQUNMLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxFQUNiO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixZQUFZO0FBQUEsSUFDWixPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsUUFDTixRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsUUFDZCxRQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
