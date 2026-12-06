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
const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/speedometer', label: 'Speedometer', icon: NavigationIcons.Speedometer },
      { to: '/wealth-chart', label: 'Wealth Chart', icon: NavigationIcons.WealthChart },
      { to: '/dashboard', label: 'Overview', icon: NavigationIcons.Overview },
    ],
  },
  {
    label: 'Money',
    items: [
      { to: '/transactions', label: 'Transactions', icon: NavigationIcons.Transactions },
      { to: '/budgets', label: 'Budgets', icon: NavigationIcons.Budgets },
      { to: '/cash-flow', label: 'Cash Flow', icon: NavigationIcons.CashFlow },
      { to: '/recurring', label: 'Recurring', icon: NavigationIcons.Recurring },
      { to: '/accounts', label: 'Accounts', icon: NavigationIcons.Accounts },
    ],
  },
  {
    label: 'Wealth',
    items: [
      { to: '/net-worth', label: 'Net Worth', icon: NavigationIcons.NetWorth },
      { to: '/assets', label: 'Assets', icon: NavigationIcons.Assets },
      { to: '/liabilities', label: 'Liabilities', icon: NavigationIcons.Liabilities },
      { to: '/investments', label: 'Investments', icon: NavigationIcons.Investments },
      { to: '/goals', label: 'Goals', icon: NavigationIcons.Goals },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/insights', label: 'Insights', icon: NavigationIcons.Insights },
      { to: '/reports', label: 'Reports', icon: NavigationIcons.Reports },
    ],
  },
]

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

      <style>{`
        .global-sidebar {
          width: 240px;
          flex: none;
          padding: 20px 16px;
          background: var(--surface);
          border-right: 1px solid var(--border);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          gap: 2px;
          position: sticky;
          top: 0;
          height: 100vh;
          font-size: 14px;
          line-height: 1.5;
          transition: width 0.3s ease, padding 0.3s ease;
        }

        .global-sidebar.collapsed {
          width: 72px;
          padding: 20px 12px;
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 20px;
          padding: 0 4px;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          min-height: 32px;
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: var(--primary);
          color: #fff;
          display: grid;
          place-items: center;
          font-size: 16px;
          font-weight: 700;
        }

        .toggle-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 4px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.15s ease, color 0.15s ease, transform 0.3s ease;
        }

        .toggle-btn:hover {
          background: var(--surface-hover);
          color: var(--text);
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 2px;
          flex: 1;
          overflow-y: auto;
        }

        .nav-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .nav-group + .nav-group {
          margin-top: 14px;
        }

        .nav-group-label {
          padding: 6px 12px 4px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--text-muted);
        }

        .nav-group-divider {
          height: 1px;
          background: var(--border);
          margin: 8px 8px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 10px 12px;
          border: 0;
          background: transparent;
          border-radius: 10px;
          color: var(--text-muted);
          font-family: inherit;
          font-size: 14px;
          line-height: 1.5;
          font-weight: 500;
          text-align: left;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
          white-space: nowrap;
          overflow: hidden;
        }

        .nav-icon {
          flex-shrink: 0;
          min-width: 20px;
        }

        .nav-label {
          opacity: 1;
          transition: opacity 0.2s ease;
        }

        .global-sidebar.collapsed .nav-label {
          opacity: 0;
          width: 0;
        }

        .nav-item:hover {
          background: var(--surface-hover);
          color: var(--text);
        }

        .nav-item.active {
          background: var(--primary-soft);
          color: var(--primary-text);
        }

        .global-sidebar.collapsed .nav-item {
          justify-content: center;
          padding: 10px;
        }

        .global-sidebar.collapsed .nav-item .nav-icon {
          margin: 0;
        }

        .sidebar-footer {
          display: flex;
          flex-direction: column;
          gap: 2px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid var(--border);
        }

        .user-profile {
          display: flex;
          gap: 10px;
          align-items: center;
          color: var(--text);
          padding: 10px 12px;
          border-radius: 10px;
          margin-top: 8px;
          transition: opacity 0.2s ease;
        }

        .user-profile.collapsed {
          justify-content: center;
          padding: 10px;
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--primary);
          color: #fff;
          display: grid;
          place-items: center;
          font-size: 12px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .user-name {
          font-weight: 500;
          font-size: 14px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .global-sidebar.collapsed .user-name {
          display: none;
        }

        .sign-out {
          justify-content: flex-start;
        }

        .global-sidebar.collapsed .sign-out {
          justify-content: center;
        }
      `}</style>
    </aside>
  )
}
