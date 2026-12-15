// Contracts of the remotes the root app loads at runtime (each is <app>/src/views/index.ts).
declare module "auth/pages" {
  import type { ComponentType } from "react";
  export const Login: ComponentType;
  export const VerifyOtp: ComponentType;
  export const Register: ComponentType;
  export const ForgotPassword: ComponentType;
  export const CreateUser: ComponentType;
}

declare module "dashboard/pages" {
  import type { ComponentType } from "react";
  export const Dashboard: ComponentType;
}

declare module "job-descriptions/pages" {
  import type { ComponentType } from "react";
  export const JobsPage: ComponentType;
}

declare module "candidates/pages" {
  import type { ComponentType } from "react";
  export const CandidatesPage: ComponentType;
}

declare module "cv-analysis/pages" {
  import type { ComponentType } from "react";
  export const AnalysisPage: ComponentType;
  export const AnalysisReportPage: ComponentType;
}

declare module "compare/pages" {
  import type { ComponentType } from "react";
  export const ComparisonPage: ComponentType;
}

declare module "hire-dashboard/pages" {
  import type { ComponentType } from "react";
  export const HireDashboard: ComponentType;
  export const HireReports: ComponentType;
}

declare module "ats/pages" {
  import type { ComponentType } from "react";
  export const AtsIndex: ComponentType;
  export const AtsCandidate: ComponentType;
  export const AtsClient: ComponentType;
}

declare module "intelligence/pages" {
  import type { ComponentType } from "react";
  export const Intelligence: ComponentType;
  export const IntelligenceSettings: ComponentType;
}

declare module "c2h/pages" {
  import type { ComponentType } from "react";
  export const C2h: ComponentType;
}

declare module "enhancements/pages" {
  import type { ComponentType } from "react";
  export const Enhancements: ComponentType;
  export const EnhancementSettings: ComponentType;
}

declare module "candidate-enhancements/pages" {
  import type { ComponentType } from "react";
  export const CandidateEnhancements: ComponentType;
}

declare module "integrations/pages" {
  import type { ComponentType } from "react";
  export const Integrations: ComponentType;
}

declare module "enhancement-api/pages" {
  import type { ComponentType } from "react";
  export const EnhancementApi: ComponentType;
}

declare module "team-management/pages" {
  import type { ComponentType } from "react";
  export const TeamManagementPage: ComponentType;
}

declare module "credits/pages" {
  import type { ComponentType } from "react";
  export const CreditManagementPage: ComponentType;
}

declare module "invitations/pages" {
  import type { ComponentType } from "react";
  export const InvitationsPage: ComponentType;
}

declare module "subscriptions/pages" {
  import type { ComponentType } from "react";
  export const SubscriptionPlans: ComponentType;
}

declare module "settings/pages" {
  import type { ComponentType } from "react";
  export const SettingsPage: ComponentType;
}

declare module "hire-admin/pages" {
  import type { ComponentType } from "react";
  export const HireAdmin: ComponentType;
}

declare module "platform-dashboard/pages" {
  import type { ComponentType } from "react";
  export const PlatformDashboard: ComponentType;
}

declare module "admins/pages" {
  import type { ComponentType } from "react";
  export const AdminsPage: ComponentType;
}

declare module "analytics/pages" {
  import type { ComponentType } from "react";
  export const AnalyticsPage: ComponentType;
}

declare module "global-database/pages" {
  import type { ComponentType } from "react";
  export const GlobalDatabase: ComponentType;
}

declare module "features/pages" {
  import type { ComponentType } from "react";
  export const FeaturesPage: ComponentType;
}

declare module "audit-logs/pages" {
  import type { ComponentType } from "react";
  export const AuditLogsPage: ComponentType;
}

declare module "hire-public/pages" {
  import type { ComponentType } from "react";
  export const HireApplyPage: ComponentType;
  export const HireAssessmentPage: ComponentType;
  export const HireClientAccess: ComponentType;
}

declare module "website/pages" {
  import type { ComponentType } from "react";
  export const WebsiteHome: ComponentType;
  export const HireSiteRedirect: ComponentType;
  export const new2: ComponentType;
}

declare module "website/old" {
  import type { ComponentType } from "react";
  export const OldWebsite: ComponentType;
}
