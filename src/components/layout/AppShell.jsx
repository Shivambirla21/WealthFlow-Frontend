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
      <style>{`
        .app-shell {
          display: flex;
          width: 100%;
          min-height: 100vh;
          background: var(--color-bg);
          color: var(--color-text);
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          font-size: 14px;
          line-height: 1.5;
          font-variant-numeric: tabular-nums;
        }

        .app-body {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .app-main {
          flex: 1;
          min-width: 0;
          min-height: calc(100vh - 57px);
        }

        .app-main:focus {
          outline: none;
        }

        .skip-link {
          position: fixed;
          top: -48px;
          left: 16px;
          z-index: var(--z-toast);
          padding: 10px 16px;
          border-radius: 8px;
          background: var(--color-primary);
          color: #fff;
          font-weight: 600;
          text-decoration: none;
          transition: top 0.15s ease;
        }

        .skip-link:focus-visible {
          top: 12px;
        }

        /* Leave room for the mobile bottom bar under 768px. */
        @media (max-width: 767px) {
          .app-main {
            padding-bottom: 72px;
          }
        }
      `}</style>
    </div>
  )
}
