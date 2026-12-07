import Modal from '../ui/Modal.jsx'

/*
 * ShortcutsDialog — "?" help dialog listing keyboard shortcuts (5.7).
 */
const SHORTCUTS = [
  ['G then D', 'Go to dashboard'],
  ['G then T', 'Go to transactions'],
  ['G then B', 'Go to budgets'],
  ['N', 'New transaction'],
  ['/', 'Search (command palette)'],
  ['?', 'Show this dialog'],
  ['Esc', 'Close dialogs and menus'],
]

export default function ShortcutsDialog({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Keyboard shortcuts">
      <ul className="shortcuts-list">
        {SHORTCUTS.map(([keys, description]) => (
          <li key={keys} className="shortcuts-row">
            <kbd className="shortcuts-kbd">{keys}</kbd>
            <span>{description}</span>
          </li>
        ))}
      </ul>
    </Modal>
  )
}
