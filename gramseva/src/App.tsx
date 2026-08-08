/**
 * Main App Component (Production)
 * Single app with 3 role logins: Resident/Officer/Dispatcher
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Loader2 } from 'lucide-react';
import ConnectionBanner from '@/components/mobile/ConnectionBanner';
import OfflineSync from '@/pwa/OfflineSync';
import AccountShortcut from '@/components/AccountShortcut';
import AppErrorBoundary from '@/components/AppErrorBoundary';
import AccessibilityControls from '@/components/AccessibilityControls';

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Lazy load screens
const SplashScreen = lazy(() => import('./screens/SplashScreen'));
const LanguageSelect = lazy(() => import('./screens/LanguageSelect'));
const NewRoleSelect = lazy(() => import('./screens/NewRoleSelect'));
const ResidentAuth = lazy(() => import('./screens/ResidentAuth'));
const AuthVerified = lazy(() => import('./screens/AuthVerified'));
const StaffLogin = lazy(() => import('./screens/StaffLogin'));

// Resident screens
const ResidentHome = lazy(() => import('./screens/ResidentHomeNew'));
const ComplaintIntake = lazy(() => import('./screens/ComplaintIntakeNew'));
const ComplaintStatus = lazy(() => import('./screens/ComplaintStatus'));
const TrackByNumber = lazy(() => import('./screens/TrackByNumber'));
const NearbyIssues = lazy(() => import('./screens/NearbyIssues'));

// Officer screens
const OfficerQueue = lazy(() => import('./screens/OfficerQueue'));
const OfficerComplaint = lazy(() => import('./screens/OfficerComplaint'));
const DepartmentWorker = lazy(() => import('./screens/DepartmentWorker'));

// Dispatcher screens
const DispatcherTriage = lazy(() => import('./screens/DispatcherTriage'));
const AdminOperations = lazy(() => import('./screens/AdminOperations'));
const Account = lazy(() => import('./screens/Account'));
const ResetPassword = lazy(() => import('./screens/ResetPassword'));
const PublicTransparency = lazy(() => import('./screens/PublicTransparency'));

// Shared
const HelpScreen = lazy(() => import('./screens/HelpScreen'));

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  const { isLoggedIn, profile } = useAuthStore();

  // Redirect logged-in users to their role-specific home
  const getHomeRoute = () => {
    if (!isLoggedIn || !profile) return '/role-select';
    
    switch (profile.role) {
      case 'resident':
        return '/resident-home';
      case 'officer':
        return '/officer-queue';
      case 'department_worker':
        return '/department-jobs';
      case 'dispatcher':
        return '/dispatcher-triage';
      case 'admin':
        return '/admin-operations';
      default:
        return '/role-select';
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppErrorBoundary><Suspense fallback={<LoadingFallback />}>
          <ConnectionBanner />
          <OfflineSync />
          <AccountShortcut />
          <AccessibilityControls />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<SplashScreen />} />
            <Route path="/language" element={<LanguageSelect />} />
            <Route path="/role-select" element={<NewRoleSelect />} />
            <Route path="/resident-auth" element={<ResidentAuth />} />
            <Route path="/auth/verified" element={<AuthVerified />} />
            <Route path="/staff-login" element={<StaffLogin />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Verified resident routes */}
            <Route
              path="/resident-home"
              element={<ProtectedRoute allowedRoles={['resident']}><ResidentHome /></ProtectedRoute>}
            />
            <Route
              path="/file-complaint"
              element={<ProtectedRoute allowedRoles={['resident']}><ComplaintIntake /></ProtectedRoute>}
            />
            <Route
              path="/track"
              element={<ProtectedRoute allowedRoles={['resident']}><TrackByNumber /></ProtectedRoute>}
            />
            <Route path="/nearby" element={<NearbyIssues />} />
            <Route path="/transparency" element={<PublicTransparency />} />
            <Route
              path="/complaint/:ticketNo"
              element={<ProtectedRoute allowedRoles={['resident']}><ComplaintStatus /></ProtectedRoute>}
            />

            {/* Officer routes (auth required) */}
            <Route
              path="/officer-queue"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerQueue />
                </ProtectedRoute>
              }
            />
            <Route
              path="/officer-complaint/:complaintId"
              element={
                <ProtectedRoute allowedRoles={['officer']}>
                  <OfficerComplaint />
                </ProtectedRoute>
              }
            />

            <Route path="/department-jobs" element={<ProtectedRoute allowedRoles={['department_worker']}><DepartmentWorker /></ProtectedRoute>} />

            {/* Dispatcher routes (auth required) */}
            <Route
              path="/dispatcher-triage"
              element={
                <ProtectedRoute allowedRoles={['dispatcher']}>
                  <DispatcherTriage />
                </ProtectedRoute>
              }
            />

            {/* Shared routes */}
            <Route path="/help" element={<HelpScreen />} />

            <Route path="/admin-operations" element={<ProtectedRoute allowedRoles={['admin']}><AdminOperations /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />

            <Route path="/admin" element={<Navigate to="/admin-operations" replace />} />

            {/* Unauthorized */}
            <Route
              path="/unauthorized"
              element={
                <div className="min-h-screen flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <p className="text-lg font-medium mb-2">Unauthorized</p>
                    <p className="text-sm text-gray-600">
                      You don't have permission to access this page
                    </p>
                  </div>
                </div>
              }
            />

            {/* Fallback - redirect to appropriate home */}
            <Route path="*" element={<Navigate to={getHomeRoute()} replace />} />
          </Routes>
        </Suspense></AppErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
