// Every app in the workspace with its fixed local port. root is the shell; the rest are remotes that
// root loads from /remotes/<name>/ (production) or http://localhost:<port>/ (pnpm dev).
// Keep in sync with the remotes in root/vite.config.mjs and the port in each app's vite.config.mjs.
export const APPS = [
  { name: "root", port: 5173 },
  { name: "auth", port: 5174 },
  { name: "dashboard", port: 5177 },
  { name: "job-descriptions", port: 5178 },
  { name: "candidates", port: 5179 },
  { name: "cv-analysis", port: 5180 },
  { name: "compare", port: 5181 },
  { name: "hire-dashboard", port: 5182 },
  { name: "ats", port: 5183 },
  { name: "intelligence", port: 5184 },
  { name: "c2h", port: 5185 },
  { name: "enhancements", port: 5186 },
  { name: "candidate-enhancements", port: 5187 },
  { name: "integrations", port: 5188 },
  { name: "enhancement-api", port: 5189 },
  { name: "team-management", port: 5190 },
  { name: "credits", port: 5191 },
  { name: "invitations", port: 5192 },
  { name: "subscriptions", port: 5193 },
  { name: "settings", port: 5194 },
  { name: "hire-admin", port: 5195 },
  { name: "platform-dashboard", port: 5196 },
  { name: "admins", port: 5197 },
  { name: "analytics", port: 5198 },
  { name: "global-database", port: 5199 },
  { name: "features", port: 5200 },
  { name: "audit-logs", port: 5201 },
  { name: "hire-public", port: 5202 },
  { name: "website", port: 5203 },
];

export const REMOTES = APPS.filter((a) => a.name !== "root").map((a) => a.name);
