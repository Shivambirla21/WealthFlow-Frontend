import { useState } from 'react'
import { Search } from 'lucide-react'
import CommandPalette from './CommandPalette.jsx'
import PeriodSelector from './PeriodSelector.jsx'
import AddMenu from './AddMenu.jsx'
import NotificationBell from './NotificationBell.jsx'
import UserMenu from './UserMenu.jsx'
import ShortcutsDialog from './ShortcutsDialog.jsx'
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts.js'

/*
 * AppHeader — global app bar (plan 5.4/5.7): command-palette trigger,
 * period selector, "+ Add" menu, notification bell, user menu, and the
 * global keyboard shortcuts (/, ?, g+d/t/b, n).
 * Rendered once inside AppShell on every authenticated page.
 */
export default function AppHeader() {
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)

  useKeyboardShortcuts({
    onPalette: () => setPaletteOpen(true),
    onHelp: () => setHelpOpen(true),
  })

  return (
    <>
      <header className="app-header">
        <button
          type="button"
          className="app-header-search"
          onClick={() => setPaletteOpen(true)}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search size={16} aria-hidden="true" />
          <span className="app-header-search-text">Search…</span>
          <kbd className="app-header-kbd">⌘K</kbd>
        </button>
        <div className="app-header-actions">
          <PeriodSelector />
          <AddMenu />
          <NotificationBell />
          <UserMenu />
        </div>
      </header>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <ShortcutsDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      <style>{`
        .app-header {
          position: sticky;
          top: 0;
          z-index: var(--z-header);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 10px 20px;
          background: var(--color-bg);
          border-bottom: 1px solid var(--color-border);
        }
        .app-header-search {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-width: 220px;
          max-width: 380px;
          flex: 1;
          padding: 8px 12px;
          border: 1px solid var(--color-border);
          border-radius: 10px;
          background: var(--color-surface);
          color: var(--color-text-muted);
          font: inherit;
          font-size: 13px;
          cursor: pointer;
          text-align: left;
        }
        .app-header-search:hover {
          border-color: var(--color-primary);
        }
        .app-header-search-text {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .app-header-kbd {
          font-family: inherit;
          font-size: 11px;
          color: var(--color-text-muted);
          background: var(--color-bg);
          border: 1px solid var(--color-border);
          border-radius: 4px;
          padding: 1px 6px;
        }
        .app-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .app-header-add {
          padding: 8px 14px;
          border: 1px solid var(--color-primary);
          border-radius: 10px;
          background: var(--color-primary);
          color: #fff;
          font: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }
        .app-header-add:hover {
          filter: brightness(1.08);
        }
        .user-menu-trigger {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px;
          border: 1px solid var(--color-border);
          border-radius: 999px;
          background: var(--color-surface);
          color: var(--color-text);
          font: inherit;
          font-size: 13px;
          cursor: pointer;
        }
        .user-menu-trigger:hover {
          background: var(--color-surface-hover);
        }
        .user-menu-avatar {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: var(--color-primary);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
        }
        .user-menu-name {
          max-width: 120px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        @media (max-width: 900px) {
          .user-menu-name,
          .period-range,
          .app-header-search-text {
            display: none;
          }
          .app-header-search {
            min-width: 40px;
            max-width: 40px;
            justify-content: center;
            padding: 8px;
          }
          .app-header {
            padding: 8px 12px;
          }
        }
        @media (max-width: 560px) {
          .app-header-add {
            padding: 8px 10px;
          }
        }
      `}</style>
    </>
  )
}
