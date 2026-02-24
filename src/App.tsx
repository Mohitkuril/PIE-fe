import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SuperAdminLogin from "./pages/SuperAdminLogin";
import AdminLogin from "./pages/AdminLogin";

import SuperAdminLayout from "./layouts/SuperAdminLayout";
import SuperAdminDashboard from "./pages/super-admin/Dashboard";
import AdminsPage from "./pages/super-admin/Admins";
import CompaniesPage from "./pages/super-admin/Companies";
import SASubscriptions from "./pages/SubscriptionPlans";
import AnalyticsPage from "./pages/super-admin/Analytics";
import SASettings from "./pages/super-admin/Settings";

import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import JobsPage from "./pages/admin/Jobs";
import AnalysisPage from "./pages/admin/Analysis";
import ReportsPage from "./pages/admin/Reports";
import AnalysisReportPage from "./pages/admin/AnalysisReport";
import ComparisonPage from "./pages/admin/Comparison";
import CandidatesPage from "./pages/admin/Candidates";
import AdminSettings from "./pages/admin/Settings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/super-admin/login" element={<SuperAdminLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Super Admin routes */}
            <Route path="/super-admin" element={
              <ProtectedRoute requiredRole="super_admin"><SuperAdminLayout /></ProtectedRoute>
            }>
              <Route index element={<SuperAdminDashboard />} />
              <Route path="admins" element={<AdminsPage />} />
              <Route path="companies" element={<CompaniesPage />} />
              <Route path="subscriptions" element={<SASubscriptions />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="settings" element={<SASettings />} />
            </Route>

            {/* Admin routes */}
            <Route path="/admin" element={
              <ProtectedRoute requiredRole="admin"><AdminLayout /></ProtectedRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="jobs" element={<JobsPage />} />
              <Route path="analysis" element={<AnalysisPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="report/:id" element={<AnalysisReportPage />} />
              <Route path="compare" element={<ComparisonPage />} />
              <Route path="candidates" element={<CandidatesPage />} />
              <Route path="subscription" element={<SASubscriptions />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
