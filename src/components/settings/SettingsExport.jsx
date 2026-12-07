import { useRef, useState } from 'react'
import { exportAll, importAll, resetAll } from '../../api/backup.js'
import { queryClient } from '../../api/queryClient.js'
import { useToast } from '../../hooks/useToast.js'
import { SettingsCard } from './controls.jsx'

function downloadJson(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function SettingsExport() {
  const toast = useToast()
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const handleExport = async () => {
    setBusy(true)
    try {
      const payload = await exportAll()
      downloadJson(payload, `wealthflow-export-${payload.exportedAt.slice(0, 10)}.json`)
      toast({ message: 'Export downloaded', type: 'success' })
    } catch {
      toast({ message: "Couldn't export data", type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const payload = JSON.parse(await file.text())
      await importAll(payload, { mode: 'replace' })
      await queryClient.invalidateQueries()
      toast({ message: 'Data imported', type: 'success' })
    } catch {
      toast({ message: "Couldn't import that file", type: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async () => {
    setBusy(true)
    try {
      await resetAll()
      await queryClient.invalidateQueries()
      toast({ message: 'All local data cleared', type: 'success' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsCard title="Export data" subtitle="Download or restore a copy of your data.">
      <div className="settings-list-item">
        <div>
          <span className="settings-icon-tile" aria-hidden="true">
            📄
          </span>
          <span>
            <b>Full data export (JSON)</b>
            <span className="settings-hint">
              Accounts, transactions, budgets, goals, assets and settings
            </span>
          </span>
        </div>
        <button
          type="button"
          className="settings-btn primary"
          disabled={busy}
          onClick={handleExport}
        >
          Export
        </button>
      </div>
      <div className="settings-list-item">
        <div>
          <span className="settings-icon-tile" aria-hidden="true">
            🗂
          </span>
          <span>
            <b>Import data (JSON)</b>
            <span className="settings-hint">Replaces current data with the file contents</span>
          </span>
        </div>
        <button
          type="button"
          className="settings-btn"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          Import…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="Import data file"
          onChange={handleImportFile}
        />
      </div>
      <div className="settings-list-item">
        <div>
          <span className="settings-icon-tile" aria-hidden="true">
            ↺
          </span>
          <span>
            <b>Reset all data</b>
            <span className="settings-hint">Erase everything stored in this browser</span>
          </span>
        </div>
        <button type="button" className="settings-btn danger" disabled={busy} onClick={handleReset}>
          Reset…
        </button>
      </div>
    </SettingsCard>
  )
}
