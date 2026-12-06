import { useState } from 'react'
import Modal from './Modal.jsx'
import Input from './Input.jsx'
import Button from './Button.jsx'

/*
 * ConfirmDialog — destructive-action confirmation built on Modal.
 * Pass `requireText` to make the user type that exact string first.
 * Usage:
 *   <ConfirmDialog isOpen={open} onClose={close} onConfirm={remove}
 *     title="Delete budget" message="This can't be undone."
 *     confirmLabel="Delete" requireText="delete" />
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  requireText,
  danger = true,
}) {
  const [typed, setTyped] = useState('')

  const handleClose = () => {
    setTyped('')
    onClose?.()
  }

  const confirmed = !requireText || typed === requireText

  const handleConfirm = () => {
    if (!confirmed) return
    setTyped('')
    onConfirm?.()
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title} className="max-w-sm">
      {message && <p className="mb-4 text-sm text-content-muted">{message}</p>}
      {requireText && (
        <div className="mb-4">
          <p className="mb-1.5 text-sm text-content-muted">
            Type <span className="font-semibold text-content">{requireText}</span> to confirm:
          </p>
          <Input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            aria-label="Confirmation text"
          />
        </div>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={handleClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={danger ? 'danger' : 'primary'}
          disabled={!confirmed}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
