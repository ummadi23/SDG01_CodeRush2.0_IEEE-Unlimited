import React, { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useComplaintStore } from './store/complaintStore.js'
import { useAuthStore } from './store/authStore.js'
import { startEscalationMonitor } from './engine/escalation.js'
import DemoGuide from './screens/DemoGuide.jsx'
import { OfflineBanner } from './pwa/OfflineBanner.jsx'

// Lazy load screens
const SplashScreen      = lazy(() => import('./screens/SplashScreen.jsx'))
const LanguageSelect    = lazy(() => import('./screens/LanguageSelect.jsx'))
const RoleSelect        = lazy(() => import('./screens/RoleSelect.jsx'))
const ResidentHome      = lazy(() => import('./screens/ResidentHome.jsx'))
const ComplaintIntake   = lazy(() => import('./screens/ComplaintIntake.jsx'))
const ComplaintStatus   = lazy(() => import('./screens/ComplaintStatus.jsx'))
const TrackByNumber     = lazy(() => import('./screens/TrackByNumber.jsx'))
const OperatorDashboard = lazy(() => import('./screens/OperatorDashboard.jsx'))
const MapView           = lazy(() => import('./screens/MapView.jsx'))
const AnalyticsDashboard= lazy(() => import('./screens/AnalyticsDashboard.jsx'))
const AdminSettings     = lazy(() => import('./screens/AdminSettings.jsx'))
const HelpScreen        = lazy(() => import('./screens/HelpScreen.jsx'))
const ModelCard         = lazy(() => import('./screens/ModelCard.jsx'))

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-teal-brand-500 flex items-center justify-center">
      <div className="spinner" role="status" aria-label="Loading" />
    </div>
  )
}

function ProtectedRoute({ children, roles }) {
  const { isLoggedIn, user } = useAuthStore()
  if (!isLoggedIn) return <Navigate to="/role" replace />
  if (roles && !roles.includes(user?.role)) return <Navigate to="/home" replace />
  return children
}

export default function App() {
  const { isLoggedIn, user } = useAuthStore()

  // Start escalation monitor
  useEffect(() => {
    const id = startEscalationMonitor(useComplaintStore, 30000)
    return () => clearInterval(id)
  }, [])

  return (
    <BrowserRouter>
      {/* Skip to main content */}
      <a href="#main" className="skip-link">Skip to main content</a>

      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/language" element={<LanguageSelect />} />
          <Route path="/role" element={<RoleSelect />} />

          {/* Resident routes */}
          <Route path="/home" element={
            <ProtectedRoute><ResidentHome /></ProtectedRoute>
          } />
          <Route path="/report" element={
            <ProtectedRoute><ComplaintIntake /></ProtectedRoute>
          } />
          <Route path="/status" element={
            <ProtectedRoute><TrackByNumber /></ProtectedRoute>
          } />
          <Route path="/status/:ticketNo" element={
            <ProtectedRoute><ComplaintStatus /></ProtectedRoute>
          } />
          <Route path="/help" element={
            <ProtectedRoute><HelpScreen /></ProtectedRoute>
          } />

          {/* Operator routes */}
          <Route path="/operator" element={
            <ProtectedRoute roles={['operator','manager','admin']}>
              <OperatorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/map" element={
            <ProtectedRoute roles={['operator','manager','admin']}>
              <MapView />
            </ProtectedRoute>
          } />

          {/* Manager routes */}
          <Route path="/analytics" element={
            <ProtectedRoute roles={['manager','admin']}>
              <AnalyticsDashboard />
            </ProtectedRoute>
          } />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin','manager']}>
              <AdminSettings />
            </ProtectedRoute>
          } />
          <Route path="/model-card" element={<ModelCard />} />

          {/* Fallback */}
          <Route path="*" element={
            isLoggedIn
              ? <Navigate to={user?.role === 'resident' ? '/home' : user?.role === 'operator' ? '/operator' : user?.role === 'manager' ? '/analytics' : '/admin'} replace />
              : <Navigate to="/" replace />
          } />
        </Routes>
      </Suspense>

      {/* Offline sync banner */}
      <OfflineBanner />

      {/* Demo Guide — always visible when logged in */}
      {isLoggedIn && <DemoGuide />}
    </BrowserRouter>
  )
}
