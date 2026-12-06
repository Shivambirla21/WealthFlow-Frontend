import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { NavigationIcons, UserIcons } from '../iconSets.js'
import { navGroups } from './navConfig.js'
import { addActions } from './addActions.js'
import { Home, Menu, Plus, X } from 'lucide-react'

/*
 * MobileNav — bottom bar + FAB + "More" drawer for viewports below
 * 768px (plan 5.3). Hidden on larger screens via CSS. The FAB opens a
 * compact add menu using the shared addActions destinations.
 */

const quickLinks = [
  { to: '/dashboard', label: 'Home', icon: Home },
  { to: '/transactions', label: 'Transactions', icon: NavigationIcons.Transactions },
  { to: '/goals', label: 'Goals', icon: NavigationIcons.Goals },
  { to: '/insights', label: 'Insights', icon: NavigationIcons.Insights },
]

function QuickLink({ to, label, icon: Icon }) {
  return (
    <NavLink to={to} className="mobile-nav-item" aria-label={label}>
      <Icon size={22} />
      <span>{label}</span>
    </NavLink>
  )
}

export default function MobileNav() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { userName, userInitials, signOut } = useAuth()

  // Close overlays on navigation (render-time state adjustment).
  const [prevPath, setPrevPath] = useState(location.pathname)
  if (prevPath !== location.pathname) {
    setPrevPath(location.pathname)
    setDrawerOpen(false)
    setAddOpen(false)
  }

  const handleSignOut = () => {
    signOut()
    navigate('/', { replace: true })
  }

  return (
    <>
      <nav className="mobile-bottom-bar" aria-label="Mobile">
        {quickLinks.map((l) => (
          <QuickLink key={l.to} {...l} />
        ))}
        <button
          type="button"
          className="mobile-nav-item"
          aria-label="More"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={22} />
          <span>More</span>
        </button>
        <button
          type="button"
          className="mobile-fab"
          aria-label="Add"
          aria-expanded={addOpen}
          onClick={() => setAddOpen((v) => !v)}
        >
          <Plus size={26} />
        </button>
      </nav>

      {addOpen && (
        <div className="mobile-overlay" role="presentation">
          <button
            type="button"
            className="mobile-backdrop"
            aria-label="Close add menu"
            onClick={() => setAddOpen(false)}
          />
          <div className="mobile-add-menu" role="menu" aria-label="Add">
            {addActions.map((a) => (
              <NavLink key={a.id} to={a.to} role="menuitem" className="mobile-add-item">
                {a.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}

      {drawerOpen && (
        <div className="mobile-overlay" role="presentation">
          <button
            type="button"
            className="mobile-backdrop"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Navigation">
            <div className="mobile-drawer-header">
              <div className="mobile-user">
                <div className="user-avatar">{userInitials}</div>
                <span className="user-name">{userName}</span>
              </div>
              <button
                type="button"
                className="mobile-drawer-close"
                aria-label="Close navigation"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <nav className="mobile-drawer-nav" aria-label="All pages">
              {navGroups.map((group) => (
                <div className="nav-group" key={group.label}>
                  <div className="nav-group-label">{group.label}</div>
                  {group.items.map((item) => {
                    const IconComponent = item.icon
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                        onClick={() => setDrawerOpen(false)}
                      >
                        <IconComponent size={20} className="nav-icon" />
                        <span className="nav-label">{item.label}</span>
                      </NavLink>
                    )
                  })}
                </div>
              ))}
              <div className="nav-group">
                <NavLink to="/help" className="nav-item" onClick={() => setDrawerOpen(false)}>
                  <NavigationIcons.Help size={20} className="nav-icon" />
                  <span className="nav-label">Help</span>
                </NavLink>
                <NavLink to="/settings" className="nav-item" onClick={() => setDrawerOpen(false)}>
                  <NavigationIcons.Settings size={20} className="nav-icon" />
                  <span className="nav-label">Settings</span>
                </NavLink>
                <button type="button" className="nav-item sign-out" onClick={handleSignOut}>
                  <UserIcons.LogOut size={20} className="nav-icon" />
                  <span className="nav-label">Sign out</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      )}

      <style>{`
        .mobile-bottom-bar {
          display: none;
        }

        @media (max-width: 767px) {
          .mobile-bottom-bar {
            display: flex;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: var(--z-header);
            align-items: center;
            justify-content: space-around;
            padding: 6px 8px calc(6px + env(safe-area-inset-bottom));
            background: var(--surface);
            border-top: 1px solid var(--border);
          }

          .mobile-nav-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 2px;
            padding: 6px 10px;
            border: 0;
            background: transparent;
            color: var(--text-muted);
            font: 500 11px inherit;
            text-decoration: none;
            cursor: pointer;
            min-width: 56px;
          }

          .mobile-nav-item.active,
          .mobile-nav-item[aria-current='page'] {
            color: var(--primary-text);
          }

          .mobile-fab {
            position: absolute;
            top: -26px;
            left: 50%;
            transform: translateX(-50%);
            width: 52px;
            height: 52px;
            border-radius: 50%;
            border: none;
            background: var(--primary);
            color: #fff;
            display: grid;
            place-items: center;
            cursor: pointer;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
          }

          .mobile-backdrop {
            position: absolute;
            inset: 0;
            border: none;
            background: transparent;
            cursor: default;
          }

          .mobile-overlay > *:not(.mobile-backdrop) {
            position: relative;
          }

          .mobile-overlay {
            position: fixed;
            inset: 0;
            z-index: var(--z-modal);
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: flex-end;
          }

          .mobile-add-menu {
            width: 100%;
            background: var(--surface);
            border-radius: 16px 16px 0 0;
            padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
            display: flex;
            flex-direction: column;
          }

          .mobile-add-item {
            padding: 14px 8px;
            color: var(--text);
            text-decoration: none;
            font-weight: 500;
            border-bottom: 1px solid var(--border);
          }

          .mobile-add-item:last-child {
            border-bottom: none;
          }

          .mobile-drawer {
            width: 100%;
            max-height: 85vh;
            background: var(--surface);
            border-radius: 16px 16px 0 0;
            display: flex;
            flex-direction: column;
            overflow: hidden;
          }

          .mobile-drawer-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 16px;
            border-bottom: 1px solid var(--border);
          }

          .mobile-user {
            display: flex;
            align-items: center;
            gap: 10px;
          }

          .user-avatar {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: var(--primary);
            color: #fff;
            display: grid;
            place-items: center;
            font-size: 13px;
            font-weight: 600;
          }

          .user-name {
            font-weight: 600;
          }

          .mobile-drawer-close {
            border: none;
            background: transparent;
            color: var(--text-muted);
            cursor: pointer;
            padding: 6px;
          }

          .mobile-drawer-nav {
            overflow-y: auto;
            padding: 8px 16px 24px;
            display: flex;
            flex-direction: column;
            gap: 2px;
          }

          .mobile-drawer-nav .nav-group-label {
            padding: 10px 12px 4px;
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.06em;
            text-transform: uppercase;
            color: var(--text-muted);
          }

          .mobile-drawer-nav .nav-group + .nav-group {
            margin-top: 10px;
          }

          .mobile-drawer-nav .nav-item {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px;
            border-radius: 10px;
            color: var(--text-muted);
            text-decoration: none;
            font-weight: 500;
          }

          .mobile-drawer-nav .nav-item.active {
            background: var(--primary-soft);
            color: var(--primary-text);
          }

          .mobile-drawer-nav .sign-out {
            border: none;
            background: transparent;
            width: 100%;
            text-align: left;
            cursor: pointer;
            font: inherit;
          }
        }
      `}</style>
    </>
  )
}
