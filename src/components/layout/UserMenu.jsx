import { useNavigate } from 'react-router-dom'
import Menu from '../ui/Menu.jsx'
import { useAuth } from '../../hooks/useAuth.js'

/*
 * UserMenu — avatar dropdown in the app header (plan 5.4):
 * settings, help, sign out.
 */
export default function UserMenu() {
  const navigate = useNavigate()
  const { userName, userInitials, signOut } = useAuth()

  const items = [
    { label: 'Settings', onSelect: () => navigate('/settings') },
    { label: 'Help', onSelect: () => navigate('/help') },
    {
      label: 'Sign out',
      danger: true,
      onSelect: () => {
        signOut()
        navigate('/login')
      },
    },
  ]

  return (
    <Menu
      label={userName || 'Account'}
      items={items}
      trigger={
        <button
          type="button"
          className="user-menu-trigger"
          aria-label={`Account menu for ${userName || 'user'}`}
        >
          <span className="user-menu-avatar" aria-hidden="true">
            {userInitials || '?'}
          </span>
          <span className="user-menu-name">{userName}</span>
        </button>
      }
    />
  )
}
