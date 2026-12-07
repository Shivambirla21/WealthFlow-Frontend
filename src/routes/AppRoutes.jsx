import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import RouteErrorBoundary from '../components/routing/RouteErrorBoundary.jsx'
import PageSkeleton from '../components/routing/PageSkeleton.jsx'
import AppShell from '../components/layout/AppShell.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useSettings } from '../hooks/useSettings.js'
import LandingPage from '../pages/LandingPage.jsx'
import LoginPage from '../pages/LoginPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import SectionPage from '../pages/SectionPage.jsx'

/*
 * AppRoutes — all routes (plan 5.5). Every page is React.lazy with a
 * PageSkeleton Suspense fallback and a per-route RouteErrorBoundary.
 * OnboardingPage is lazy too — it is the full-screen first-run flow.
 */

const lazyPage = (loader) => {
  const Lazy = lazy(loader)
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageSkeleton />}>
        <Lazy />
      </Suspense>
    </RouteErrorBoundary>
  )
}

const DevUiPage = lazy(() => import('../pages/DevUiPage.jsx'))

function GuestOnly() {
  const { ready, currentUser } = useAuth()
  if (!ready) return <PageSkeleton />
  if (currentUser) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

function RequireAuth() {
  const { ready, currentUser } = useAuth()
  if (!ready) return <PageSkeleton />
  if (!currentUser) return <Navigate to="/login" replace />
  return <Outlet />
}

// First-run gate: send users who haven't finished onboarding there once.
function OnboardingGate() {
  const { onboardingDone } = useSettings()
  const location = useLocation()
  if (!onboardingDone && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />
  }
  return <Outlet />
}

function AppLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}

export default function AppRoutes() {
  return (
    <Routes>
      {import.meta.env.DEV && (
        <Route
          path="/dev/ui"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <DevUiPage />
            </Suspense>
          }
        />
      )}
      <Route element={<GuestOnly />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage mode="login" />} />
        <Route path="/signup" element={<LoginPage mode="signup" />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={lazyPage(() => import('../pages/OnboardingPage.jsx'))} />
        <Route element={<OnboardingGate />}>
          <Route element={<AppLayout />}>
            <Route
              path="/dashboard"
              element={lazyPage(() => import('../pages/DashboardPage.jsx'))}
            />
            <Route
              path="/speedometer"
              element={lazyPage(() => import('../pages/SpeedometerPage.jsx'))}
            />
            <Route
              path="/wealth-chart"
              element={lazyPage(() => import('../pages/WealthChartPage.jsx'))}
            />
            <Route
              path="/transactions"
              element={lazyPage(() => import('../pages/TransactionsPage.jsx'))}
            />
            <Route path="/budgets" element={lazyPage(() => import('../pages/BudgetsPage.jsx'))} />
            <Route
              path="/cash-flow"
              element={lazyPage(() => import('../pages/CashFlowPage.jsx'))}
            />
            <Route path="/goals" element={lazyPage(() => import('../pages/GoalsPage.jsx'))} />
            <Route
              path="/net-worth"
              element={lazyPage(() => import('../pages/NetWorthPage.jsx'))}
            />
            <Route
              path="/investments"
              element={lazyPage(() => import('../pages/InvestmentsPage.jsx'))}
            />
            <Route path="/assets" element={lazyPage(() => import('../pages/AssetsPage.jsx'))} />
            <Route
              path="/liabilities"
              element={lazyPage(() => import('../pages/LiabilitiesPage.jsx'))}
            />
            <Route
              path="/recurring"
              element={lazyPage(() => import('../pages/RecurringPage.jsx'))}
            />
            <Route path="/accounts" element={lazyPage(() => import('../pages/AccountsPage.jsx'))} />
            <Route path="/reports" element={lazyPage(() => import('../pages/ReportsPage.jsx'))} />
            <Route path="/insights" element={lazyPage(() => import('../pages/InsightsPage.jsx'))} />
            <Route
              path="/notifications"
              element={lazyPage(() => import('../pages/NotificationsPage.jsx'))}
            />
            <Route path="/help" element={<SectionPage title="Help" />} />
            <Route path="/settings" element={lazyPage(() => import('../pages/SettingsPage.jsx'))} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
