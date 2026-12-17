import React from 'react';
import { Loader2 } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CrmLayout } from './layouts/CrmLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { SignupPage } from './pages/auth/SignupPage';
import { AnalyticsPage } from './pages/crm/AnalyticsPage';
import { BookingsPage } from './pages/crm/BookingsPage';
import { CommunicationsPage } from './pages/crm/CommunicationsPage';
import { DashboardPage } from './pages/crm/DashboardPage';
import { FinancePage } from './pages/crm/FinancePage';
import { FollowUpsPage } from './pages/crm/FollowUpsPage';
import { LeadsPage } from './pages/crm/LeadsPage';
import { ReportsPage } from './pages/crm/ReportsPage';
import { SettingsPage } from './pages/crm/SettingsPage';
import { TeamPage } from './pages/crm/TeamPage';
import { AboutPage } from './pages/public/AboutPage';
import { BookDemoPage } from './pages/public/BookDemoPage';
import { ContactPage } from './pages/public/ContactPage';
import { FeaturesPage } from './pages/public/FeaturesPage';
import { HomePage } from './pages/public/HomePage';
import { IntegrationsPage } from './pages/public/IntegrationsPage';
import { PricingPage } from './pages/public/PricingPage';
import { SolutionsPage } from './pages/public/SolutionsPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const PermissionGuard: React.FC<{ permission: string; children: React.ReactNode }> = ({
  permission,
  children,
}) => {
  const { hasPermission } = useAuth();
  if (!hasPermission(permission)) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center text-xs text-amber-900">
        <h2 className="text-sm font-bold">Access Restricted</h2>
        <p className="mt-1">
          Your current role does not have the <code>{permission}</code> permission required to view
          this module.
        </p>
      </div>
    );
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route
            path="/"
            element={<PublicLayout>{(openDemo) => <HomePage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/features"
            element={<PublicLayout>{(openDemo) => <FeaturesPage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/solutions"
            element={<PublicLayout>{(openDemo) => <SolutionsPage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/integrations"
            element={<PublicLayout>{(openDemo) => <IntegrationsPage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/pricing"
            element={<PublicLayout>{(openDemo) => <PricingPage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/about"
            element={<PublicLayout>{(openDemo) => <AboutPage onOpenBookDemo={openDemo} />}</PublicLayout>}
          />
          <Route
            path="/contact"
            element={<PublicLayout>{() => <ContactPage />}</PublicLayout>}
          />
          <Route
            path="/book-demo"
            element={<PublicLayout>{() => <BookDemoPage />}</PublicLayout>}
          />

          {/* Auth Routes */}
          <Route path="/login" element={<PublicLayout>{() => <LoginPage />}</PublicLayout>} />
          <Route path="/signup" element={<PublicLayout>{() => <SignupPage />}</PublicLayout>} />
          <Route
            path="/forgot-password"
            element={<PublicLayout>{() => <ForgotPasswordPage />}</PublicLayout>}
          />
          <Route
            path="/reset-password"
            element={<PublicLayout>{() => <ResetPasswordPage />}</PublicLayout>}
          />

          {/* Authenticated CRM Routes */}
          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <CrmLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/app/dashboard" replace />} />
            <Route
              path="dashboard"
              element={
                <PermissionGuard permission="dashboard:view">
                  <DashboardPage />
                </PermissionGuard>
              }
            />
            <Route
              path="leads"
              element={
                <PermissionGuard permission="leads:view">
                  <LeadsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="communications"
              element={
                <PermissionGuard permission="calls:view">
                  <CommunicationsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="followups"
              element={
                <PermissionGuard permission="followups:view">
                  <FollowUpsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="team"
              element={
                <PermissionGuard permission="team:view">
                  <TeamPage />
                </PermissionGuard>
              }
            />
            <Route
              path="analytics"
              element={
                <PermissionGuard permission="analytics:view">
                  <AnalyticsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="bookings"
              element={
                <PermissionGuard permission="bookings:view">
                  <BookingsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="finance"
              element={
                <PermissionGuard permission="finance:view">
                  <FinancePage />
                </PermissionGuard>
              }
            />
            <Route
              path="reports"
              element={
                <PermissionGuard permission="reports:view">
                  <ReportsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="settings"
              element={
                <PermissionGuard permission="settings:view">
                  <SettingsPage />
                </PermissionGuard>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
