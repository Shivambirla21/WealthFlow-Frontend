import { useState } from 'react'
import { Moon, Search, Sun, X } from 'lucide-react'
import IconButton from '../ui/IconButton.jsx'
import { useTheme } from '../../hooks/useTheme.js'

/*
 * PageHeader — per-page header (plan 5.1). Drop-in replacement for the
 * old GlobalHeader: same props, semantic <header> landmark and a real
 * <h1>. The command palette (5.4) will replace the local search box.
 */
export default function PageHeader({
  title,
  subtitle,
  showSearch = true,
  showAddButton = true,
  addButtonText = 'Add',
  onAddClick,
  additionalActions,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const handleSearch = (e) => {
    setSearchQuery(e.target.value)
  }

  const clearSearch = () => {
    setSearchQuery('')
  }

  return (
    <header className="page-header">
      <div className="header-left">
        <h1>{title}</h1>
        {subtitle && <div className="subtitle">{subtitle}</div>}
      </div>

      <div className="header-right">
        {showSearch && (
          <div className={`search-bar ${isSearchFocused ? 'focused' : ''}`}>
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search..."
              aria-label="Search"
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-btn"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
            <span className="shortcut">⌘K</span>
          </div>
        )}
        {additionalActions}
        <IconButton
          icon={isDark ? Sun : Moon}
          label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          pressed={isDark}
          onClick={toggleTheme}
          className="theme-btn"
        />
        {showAddButton && (
          <button type="button" className="btn primary" onClick={onAddClick}>
            + {addButtonText}
          </button>
        )}
      </div>
    </header>
  )
}
