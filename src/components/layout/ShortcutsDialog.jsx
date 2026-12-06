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
      <style>{`
        .shortcuts-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .shortcuts-row {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 14px;
        }
        .shortcuts-kbd {
          min-width: 88px;
          text-align: center;
          padding: 4px 8px;
          border: 1px solid var(--color-border);
          border-radius: 6px;
          background: var(--color-bg);
          font-family: inherit;
          font-size: 12px;
          color: var(--color-text);
        }
      `}</style>
    </Modal>
  )
}
