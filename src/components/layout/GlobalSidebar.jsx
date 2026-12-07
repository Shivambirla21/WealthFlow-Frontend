import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { useSettings } from '../../hooks/useSettings.js'
import Logo from '../../components/Logo.jsx'
import { NavigationIcons, UserIcons } from '../iconSets.js'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/*
 * GlobalSidebar — grouped primary navigation (plan 5.2).
 * Collapsed state persists via settings.sidebarCollapsed. The toggle
 * exposes aria-expanded; nav items keep title tooltips when collapsed.
 */
import { navGroups } from './navConfig.js'

function NavItem({ item, isCollapsed }) {
  const IconComponent = item.icon
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
      title={isCollapsed ? item.label : undefined}
    >
      <IconComponent size={20} className="nav-icon" />
      {!isCollapsed && <span className="nav-label">{item.label}</span>}
    </NavLink>
  )
}

export default function GlobalSidebar() {
  const { sidebarCollapsed: isCollapsed, updateSettings } = useSettings()
  const { userName, userInitials, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/', { replace: true })
  }

  const toggleSidebar = () => {
    updateSettings({ sidebarCollapsed: !isCollapsed })
  }

  return (
    <aside
      className={`global-sidebar ${isCollapsed ? 'collapsed' : ''}`}
      aria-label="Main navigation"
    >
      <div className="sidebar-header">
        <div className="sidebar-logo">
          {!isCollapsed && <Logo height={32} />}
          {isCollapsed && <div className="logo-icon">W</div>}
        </div>
        <button
          type="button"
          className="toggle-btn"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!isCollapsed}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Main">
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            {!isCollapsed ? (
              <div className="nav-group-label">{group.label}</div>
            ) : (
              <div className="nav-group-divider" aria-hidden="true" />
            )}
            {group.items.map((item) => (
              <NavItem key={item.to} item={item} isCollapsed={isCollapsed} />
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavItem
          item={{ to: '/help', label: 'Help', icon: NavigationIcons.Help }}
          isCollapsed={isCollapsed}
        />
        <NavItem
          item={{ to: '/settings', label: 'Settings', icon: NavigationIcons.Settings }}
          isCollapsed={isCollapsed}
        />
        <button
          type="button"
          className="nav-item sign-out"
          onClick={handleSignOut}
          title={isCollapsed ? 'Sign out' : undefined}
        >
          <UserIcons.LogOut size={20} className="nav-icon" />
          {!isCollapsed && <span className="nav-label">Sign out</span>}
        </button>
        {!isCollapsed && (
          <div className="user-profile">
            <div className="user-avatar">{userInitials}</div>
            <span className="user-name">{userName}</span>
          </div>
        )}
        {isCollapsed && (
          <div className="user-profile collapsed">
            <div className="user-avatar" title={userName}>
              {userInitials}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
