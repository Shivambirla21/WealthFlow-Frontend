import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from '../ui/Modal.jsx'
import { resetAll } from '../../api/backup.js'
import { queryClient } from '../../api/queryClient.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { SettingsCard, SettingsRow } from './controls.jsx'

/*
 * Delete account — Phase 1 is local-only, so "delete" means wiping all
 * wf:v1:* data (resetAll) and signing out. Typed DELETE confirmation.
 */
export default function SettingsDelete() {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const { signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const confirm = async () => {
    if (text !== 'DELETE') return
    setBusy(true)
    try {
      await resetAll()
      await queryClient.invalidateQueries()
      signOut()
      navigate('/', { replace: true })
    } catch {
      toast({ message: "Couldn't delete data", type: 'error' })
      setBusy(false)
      setOpen(false)
    }
  }

  return (
    <>
      <SettingsCard title="Delete account" danger>
        <SettingsRow
          label="Before you go"
          hint="Export your data first — deleted data can't be recovered"
        >
          <button
            type="button"
            className="settings-btn danger"
            onClick={() => {
              setText('')
              setOpen(true)
            }}
          >
            Delete account…
          </button>
        </SettingsRow>
      </SettingsCard>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Delete your account?">
        <p className="settings-hint">
          This permanently removes all local WealthFlow data. Type <b>DELETE</b> to confirm.
        </p>
        <input
          type="text"
          className="settings-input"
          placeholder="Type DELETE"
          aria-label="Type DELETE to confirm"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="settings-actions">
          <button type="button" className="settings-btn" onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button
            type="button"
            className={`settings-btn danger${text === 'DELETE' ? ' filled' : ''}`}
            disabled={text !== 'DELETE' || busy}
            onClick={confirm}
          >
            {busy ? 'Deleting…' : 'Delete account'}
          </button>
        </div>
      </Modal>
    </>
  )
}
