// All routes of the PIE shell. Pages come from the remotes listed in scripts/apps.mjs
// (loaded at runtime through @originjs/vite-plugin-federation, see vite.config.mjs).
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@pie/auth";

import { remotePage } from "./utils/loadRemotePage";
import HireRedirects from "./views/HireRedirects";
import { RemotePage } from "./components/RemotePage";
import { FeatureGate } from "./components/FeatureGate";

import NotFound from "./views/NotFound";

import { lazy } from "react";

const SuperAdminLayout = lazy(() => import("./layout/SuperAdminLayout"));
const AdminLayout = lazy(() => import("./layout/AdminLayout"));
const UserLayout = lazy(() => import("./layout/UserLayout"));
const HireWorkspaceLayout = lazy(() => import("./layout/HireWorkspaceLayout"));

// Auth micro frontend (auth/)
const Login = remotePage(() => import("auth/pages"), "Login");
const VerifyOtp = remotePage(() => import("auth/pages"), "VerifyOtp");
const Register = remotePage(() => import("auth/pages"), "Register");
const ForgotPassword = remotePage(() => import("auth/pages"), "ForgotPassword");
const CreateUser = remotePage(() => import("auth/pages"), "CreateUser");

// One micro frontend per sidebar screen (scripts/apps.mjs lists them with their ports)
const Dashboard = remotePage(() => import("dashboard/pages"), "Dashboard");
const JobsPage = remotePage(() => import("job-descriptions/pages"), "JobsPage");
const CandidatesPage = remotePage(() => import("candidates/pages"), "CandidatesPage");
const AnalysisPage = remotePage(() => import("cv-analysis/pages"), "AnalysisPage");
const AnalysisReportPage = remotePage(() => import("cv-analysis/pages"), "AnalysisReportPage");
const ComparisonPage = remotePage(() => import("compare/pages"), "ComparisonPage");

const PlatformDashboard = remotePage(() => import("platform-dashboard/pages"), "PlatformDashboard");
const AdminsPage = remotePage(() => import("admins/pages"), "AdminsPage");
const WebsiteEnquiriesPage = remotePage(() => import("admins/pages"), "WebsiteEnquiriesPage");
const SubscriptionPlans = remotePage(() => import("subscriptions/pages"), "SubscriptionPlans");
const AnalyticsPage = remotePage(() => import("analytics/pages"), "AnalyticsPage");
const GlobalDatabase = remotePage(() => import("global-database/pages"), "GlobalDatabase");
const FeaturesPage = remotePage(() => import("features/pages"), "FeaturesPage");
const AuditLogsPage = remotePage(() => import("audit-logs/pages"), "AuditLogsPage");
const SettingsPage = remotePage(() => import("settings/pages"), "SettingsPage");
const TeamManagementPage = remotePage(() => import("team-management/pages"), "TeamManagementPage");
const InvitationsPage = remotePage(() => import("invitations/pages"), "InvitationsPage");
const CreditManagementPage = remotePage(() => import("credits/pages"), "CreditManagementPage");

const HireDashboard = remotePage(() => import("hire-dashboard/pages"), "HireDashboard");
const HireReports = remotePage(() => import("hire-dashboard/pages"), "HireReports");
const AtsIndex = remotePage(() => import("ats/pages"), "AtsIndex");
const AtsCandidate = remotePage(() => import("ats/pages"), "AtsCandidate");
const AtsClient = remotePage(() => import("ats/pages"), "AtsClient");
const Intelligence = remotePage(() => import("intelligence/pages"), "Intelligence");
const IntelligenceSettings = remotePage(() => import("intelligence/pages"), "IntelligenceSettings");
const C2h = remotePage(() => import("c2h/pages"), "C2h");

const Enhancements = remotePage(() => import("enhancements/pages"), "Enhancements");
const EnhancementSettings = remotePage(() => import("enhancements/pages"), "EnhancementSettings");
const CandidateEnhancements = remotePage(() => import("candidate-enhancements/pages"), "CandidateEnhancements");
const Integrations = remotePage(() => import("integrations/pages"), "Integrations");
const EnhancementApi = remotePage(() => import("enhancement-api/pages"), "EnhancementApi");
const HireAdmin = remotePage(() => import("hire-admin/pages"), "HireAdmin");
const WebsiteHome = remotePage(() => import("website/pages"), "WebsiteHome");
const HireSiteRedirect = remotePage(() => import("website/pages"), "HireSiteRedirect");
const HireApplyPage = remotePage(() => import("hire-public/pages"), "HireApplyPage");
const HireAssessmentPage = remotePage(() => import("hire-public/pages"), "HireAssessmentPage");
const HireClientAccess = remotePage(() => import("hire-public/pages"), "HireClientAccess");

const Router = () => (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RemotePage><WebsiteHome /></RemotePage>} />
        <Route path="/login" element={<RemotePage><Login /></RemotePage>} />
        <Route path="/verify-otp" element={<RemotePage><VerifyOtp /></RemotePage>} />
        <Route path="/register" element={<RemotePage><Register /></RemotePage>} />
        <Route path="/forgot-password" element={<RemotePage><ForgotPassword /></RemotePage>} />
        <Route path="/create-user/:token" element={<RemotePage><CreateUser /></RemotePage>} />
        <Route path="/super-admin/login" element={<Navigate to="/login" replace />} />
        <Route path="/admin/login" element={<Navigate to="/login" replace />} />

        {/* Super Admin routes */}
        <Route path="/super-admin" element={
          <ProtectedRoute requiredRole="super_admin"><RemotePage><SuperAdminLayout /></RemotePage></ProtectedRoute>
        }>
          <Route index element={<RemotePage><PlatformDashboard /></RemotePage>} />
          <Route path="admins" element={<RemotePage><AdminsPage /></RemotePage>} />
          <Route path="subscriptions" element={<RemotePage><SubscriptionPlans /></RemotePage>} />
          <Route path="analytics" element={<RemotePage><AnalyticsPage /></RemotePage>} />
          <Route path="global-database" element={<RemotePage><GlobalDatabase /></RemotePage>} />
          <Route path="features" element={<RemotePage><FeaturesPage /></RemotePage>} />
          <Route path="audit-logs" element={<RemotePage><AuditLogsPage /></RemotePage>} />
          <Route path="website-enquiries" element={<RemotePage><WebsiteEnquiriesPage /></RemotePage>} />
          <Route path="settings" element={<RemotePage><SettingsPage /></RemotePage>} />
          <Route path="report/:id/:jdId?" element={<RemotePage><AnalysisReportPage /></RemotePage>} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute requiredRole="admin"><RemotePage><AdminLayout /></RemotePage></ProtectedRoute>
        }>
          <Route index element={<RemotePage><Dashboard /></RemotePage>} />
          <Route path="jobs" element={<RemotePage><JobsPage /></RemotePage>} />
          <Route path="analysis" element={<FeatureGate feature="PIE"><RemotePage><AnalysisPage /></RemotePage></FeatureGate>} />

          <Route path="credits" element={<RemotePage><CreditManagementPage /></RemotePage>} />
          <Route path="report/:id/:jdId?" element={<RemotePage><AnalysisReportPage /></RemotePage>} />
          <Route path="compare" element={<FeatureGate feature="PIE"><RemotePage><ComparisonPage /></RemotePage></FeatureGate>} />
          <Route path="candidates" element={<RemotePage><CandidatesPage /></RemotePage>} />
          <Route path="team-management" element={<RemotePage><TeamManagementPage /></RemotePage>} />
          <Route path="invitations" element={<RemotePage><InvitationsPage /></RemotePage>} />
          <Route
            path="subscription"
            element={<ProtectedRoute requiredRole="admin"><RemotePage><SubscriptionPlans /></RemotePage></ProtectedRoute>}
          />
          <Route path="settings" element={<RemotePage><SettingsPage /></RemotePage>} />
        </Route>

        {/* User routes */}
        <Route path="/user" element={
          <ProtectedRoute requiredRole="user"><RemotePage><UserLayout /></RemotePage></ProtectedRoute>
        }>
          <Route index element={<RemotePage><Dashboard /></RemotePage>} />
          <Route path="jobs" element={<RemotePage><JobsPage /></RemotePage>} />
          <Route path="analysis" element={<FeatureGate feature="PIE"><RemotePage><AnalysisPage /></RemotePage></FeatureGate>} />

          <Route path="credits" element={<RemotePage><CreditManagementPage /></RemotePage>} />
          <Route path="report/:id/:jdId?" element={<RemotePage><AnalysisReportPage /></RemotePage>} />
          <Route path="compare" element={<FeatureGate feature="PIE"><RemotePage><ComparisonPage /></RemotePage></FeatureGate>} />
          <Route path="candidates" element={<RemotePage><CandidatesPage /></RemotePage>} />
          <Route path="team-management" element={<RemotePage><TeamManagementPage /></RemotePage>} />
          <Route path="settings" element={<RemotePage><SettingsPage /></RemotePage>} />
        </Route>

        {/* PIE Hire: public candidate + marketing routes first, then the login-guarded workspace. */}
        <Route path="/hire/apply/:roleId" element={<RemotePage><HireApplyPage /></RemotePage>} />
        <Route path="/hire/a/:linkToken" element={<RemotePage><HireAssessmentPage /></RemotePage>} />
        <Route path="/hire/client-access" element={<RemotePage><HireClientAccess /></RemotePage>} />
        <Route path="/hire/site/*" element={<RemotePage><HireSiteRedirect /></RemotePage>} />
        <Route path="/hire/candidate-enhancements" element={<RemotePage><CandidateEnhancements /></RemotePage>} />
        <Route path="/old/*" element={<Navigate to="/" replace />} />
        <Route path="/new2" element={<Navigate to="/" replace />} />
        <Route path="/new" element={<Navigate to="/" replace />} />
        {/* Authenticated Hire workspace renders inside the user's own PIE layout (PIE sidebar + PIE HIRE section). */}
        <Route path="/hire" element={
          <ProtectedRoute><RemotePage><HireWorkspaceLayout><FeatureGate feature="HIRE"><Outlet /></FeatureGate></HireWorkspaceLayout></RemotePage></ProtectedRoute>
        }>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RemotePage><HireDashboard /></RemotePage>} />
          <Route path="reports/:reportId" element={<RemotePage><HireReports /></RemotePage>} />
          <Route path="ats" element={<RemotePage><AtsIndex /></RemotePage>} />
          <Route path="ats/candidates/:id" element={<RemotePage><AtsCandidate /></RemotePage>} />
          <Route path="ats/clients/:id" element={<RemotePage><AtsClient /></RemotePage>} />
          <Route path="ats/intelligence" element={<RemotePage><Intelligence /></RemotePage>} />
          <Route path="ats/intelligence-settings" element={<RemotePage><IntelligenceSettings /></RemotePage>} />
          <Route path="c2h" element={<RemotePage><C2h /></RemotePage>} />
          <Route path="ats/integrations" element={<RemotePage><Integrations /></RemotePage>} />
          <Route path="enhancements" element={<RemotePage><Enhancements /></RemotePage>} />
          <Route path="enhancement-settings" element={<RemotePage><EnhancementSettings /></RemotePage>} />
          <Route path="enhancement-api" element={<RemotePage><EnhancementApi /></RemotePage>} />
          <Route path="admin" element={<RemotePage><HireAdmin /></RemotePage>} />
          <Route path="*" element={<HireRedirects />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
);

export default Router;
