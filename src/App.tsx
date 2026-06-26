import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import { ThemeProvider } from "@/components/ThemeProvider";

import Index from "./common/pages/Index";
import NewWebsitePage from "./pages/website/New";
import NotFound from "./common/pages/NotFound";
import Login from "./pages/Login";
import VerifyOtp from "./pages/VerifyOtp";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import CreateUser from "./pages/CreateUser";
import CommonSettings from "./common/pages/Settings";

import SuperAdminLayout from "./layout/SuperAdminLayout";
import SuperAdminDashboard from "./pages/super-admin/Dashboard";
import AdminsPage from "./pages/super-admin/Admins";
import SASubscriptions from "./common/pages/SubscriptionPlans";
import AnalyticsPage from "./pages/super-admin/Analytics";
import GlobalDatabase from "./pages/super-admin/GlobalDatabase";

import AdminLayout from "./layout/AdminLayout";
import UserLayout from "./layout/UserLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import JobsPage from "./pages/admin/Jobs";
import AnalysisPage from "./pages/admin/Analysis";

import AnalysisReportPage from "./pages/admin/AnalysisReport";
import ComparisonPage from "./pages/admin/Comparison";
import CandidatesPage from "./pages/admin/Candidates";
import TeamManagementPage from "./pages/admin/TeamManagement";
import InvitationsPage from "./pages/admin/Invitations";
import CreditManagementPage from "./pages/admin/CreditManagement";
import UserDashboard from "./pages/user/Dashboard";
import UserJobs from "./pages/user/Jobs";
import UserAnalysis from "./pages/user/Analysis";

import UserAnalysisReport from "./pages/user/AnalysisReport";
import UserComparison from "./pages/user/Comparison";
import UserCandidates from "./pages/user/Candidates";
import UserTeamManagement from "./pages/user/TeamManagement";
import UserCreditManagement from "./pages/user/CreditManagement";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        // Don't retry on authentication or permission errors
        const msg = error?.message || "";
        if (msg.includes("401") || msg.includes("403") || msg.includes("Unauthorized") || msg.includes("Forbidden")) {
          return false;
        }
        return failureCount < 1; // Retry once for other types of errors
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // Keep data fresh for 5 minutes
      gcTime: 10 * 60 * 1000, // Garbage collect unused data after 10 minutes
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* <Route path="/" element={<Index />} /> */}
            <Route path="/" element={<NewWebsitePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/create-user/:token" element={<CreateUser />} />
            <Route path="/super-admin/login" element={<Navigate to="/login" replace />} />
            <Route path="/admin/login" element={<Navigate to="/login" replace />} />

            {/* Super Admin routes */}
            <Route path="/super-admin" element={
              <ProtectedRoute requiredRole="super_admin"><SuperAdminLayout /></ProtectedRoute>
            }>
              <Route index element={<SuperAdminDashboard />} />
              <Route path="admins" element={<AdminsPage />} />
              <Route path="subscriptions" element={<SASubscriptions />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="global-database" element={<GlobalDatabase />} />
              <Route path="settings" element={<CommonSettings />} />
              <Route path="report/:id/:jdId?" element={<AnalysisReportPage />} />
            </Route>

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="analysis" element={<AnalysisPage />} />

              <Route path="credits" element={<CreditManagementPage />} />
              <Route path="report/:id/:jdId?" element={<AnalysisReportPage />} />
              <Route path="compare" element={<ComparisonPage />} />
              <Route path="candidates" element={<CandidatesPage />} />
              <Route path="team-management" element={<TeamManagementPage />} />
              <Route path="invitations" element={<InvitationsPage />} />
              <Route
                path="subscription"
                element={<ProtectedRoute requiredRole="admin"><SASubscriptions /></ProtectedRoute>}
              />
              <Route path="settings" element={<CommonSettings />} />
            </Route>

            {/* User routes */}
            <Route path="/user" element={
              <ProtectedRoute requiredRole="user"><UserLayout /></ProtectedRoute>
            }>
              <Route index element={<UserDashboard />} />
              <Route path="jobs" element={<UserJobs />} />
              <Route path="analysis" element={<UserAnalysis />} />

              <Route path="credits" element={<UserCreditManagement />} />
              <Route path="report/:id/:jdId?" element={<UserAnalysisReport />} />
              <Route path="compare" element={<UserComparison />} />
              <Route path="candidates" element={<UserCandidates />} />
              <Route path="team-management" element={<UserTeamManagement />} />
              <Route path="settings" element={<CommonSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
