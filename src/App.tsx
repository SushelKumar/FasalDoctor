import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { NotificationProvider } from './context/NotificationContext';
import { ToastProvider } from './context/ToastContext';
import { PortalLayout } from './layouts/PortalLayout';
import { PublicLayout } from './layouts/PublicLayout';

// Public Pages
import { AboutPage } from './pages/public/AboutPage';
import { FarmerMobileAppPage } from './pages/public/FarmerMobileAppPage';
import { ForgotPasswordPage } from './pages/public/ForgotPasswordPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { LandingPage } from './pages/public/LandingPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

// Expert Portal Pages
import { ExpertDashboard } from './pages/expert/ExpertDashboard';
import { ExpertFarmerHistoryPage } from './pages/expert/ExpertFarmerHistoryPage';
import { ExpertProfilePage } from './pages/expert/ExpertProfilePage';
import { ExpertRequestDetailsPage } from './pages/expert/ExpertRequestDetailsPage';
import { ExpertRequestsPage } from './pages/expert/ExpertRequestsPage';

// Admin Portal Pages
import { AdminConsultationsPage } from './pages/admin/AdminConsultationsPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminExpertsPage } from './pages/admin/AdminExpertsPage';
import { AdminKnowledgePage } from './pages/admin/AdminKnowledgePage';
import { AdminScansPage } from './pages/admin/AdminScansPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { SettingsPage } from './pages/common/SettingsPage';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPage />} />
                  <Route path="/mobile-app" element={<FarmerMobileAppPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                </Route>

                {/* Redirect legacy web farmer routes to Farmer Mobile App guide */}
                <Route path="/farmer/*" element={<Navigate to="/mobile-app" replace />} />

                {/* Protected Agricultural Expert Portal */}
                <Route element={<ProtectedRoute allowedRole="expert" />}>
                  <Route element={<PortalLayout role="expert" />}>
                    <Route path="/expert/dashboard" element={<ExpertDashboard />} />
                    <Route
                      path="/expert/requests"
                      element={<ExpertRequestsPage mode="all" />}
                    />
                    <Route
                      path="/expert/assigned"
                      element={<ExpertRequestsPage mode="assigned" />}
                    />
                    <Route
                      path="/expert/respond"
                      element={<ExpertRequestsPage mode="respond" />}
                    />
                    <Route
                      path="/expert/requests/:id"
                      element={<ExpertRequestDetailsPage />}
                    />
                    <Route path="/expert/history" element={<ExpertFarmerHistoryPage />} />
                    <Route path="/expert/profile" element={<ExpertProfilePage />} />
                    <Route path="/expert/settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                {/* Protected Admin Portal */}
                <Route element={<ProtectedRoute allowedRole="admin" />}>
                  <Route element={<PortalLayout role="admin" />}>
                    <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    <Route path="/admin/users" element={<AdminUsersPage />} />
                    <Route path="/admin/experts" element={<AdminExpertsPage />} />
                    <Route path="/admin/scans" element={<AdminScansPage />} />
                    <Route path="/admin/consultations" element={<AdminConsultationsPage />} />
                    <Route
                      path="/admin/consultations/:id"
                      element={<ExpertRequestDetailsPage />}
                    />
                    <Route path="/admin/knowledge" element={<AdminKnowledgePage />} />
                    <Route path="/admin/settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
