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
    </>
  )
}
