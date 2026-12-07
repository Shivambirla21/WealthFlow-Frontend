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
    </>
  )
}
