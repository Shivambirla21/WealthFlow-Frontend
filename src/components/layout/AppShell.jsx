import GlobalSidebar from './GlobalSidebar.jsx'
import MobileNav from './MobileNav.jsx'
import AppHeader from './AppHeader.jsx'
import RouteScrollFocus from '../routing/RouteScrollFocus.jsx'

/*
 * AppShell — authenticated app frame (plan 5.1/5.4).
 *
 * Landmark structure:
 *   skip link → <aside> sidebar (nav aria-label="Main" inside)
 *   → <header> AppHeader (palette, period, add, notifications, user)
 *   → <main id="main"> page content (per-page <header> via PageHeader)
 */
export default function AppShell({ children, sidebar }) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {sidebar ?? <GlobalSidebar />}
      <div className="app-body">
        <AppHeader />
        <RouteScrollFocus />
        <main id="main" className="app-main" tabIndex={-1}>
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  )
}
