import { useEffect, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { fetchProfile, saveProfile } from '../../api/profile.js'
import { SettingsCard, SettingsRow } from './controls.jsx'
import { useToast } from '../../hooks/useToast.js'

const EMPTY_FIELDS = {
  fullName: '',
  email: '',
  currency: 'INR',
  timezone: 'IST',
  financialYear: 'apr-mar',
  financialGoal: 'savings',
}

export default function SettingsProfile() {
  const { currentUser, userInitials, userName } = useAuth()
  const toast = useToast()
  const [fields, setFields] = useState(EMPTY_FIELDS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchProfile().then((saved) => {
      if (cancelled) return
      setFields({
        fullName: saved.fullName || currentUser?.name?.trim() || '',
        email: saved.email || currentUser?.email || '',
        currency: saved.currency || 'INR',
        timezone: saved.timezone || 'IST',
        financialYear: saved.financialYear || 'apr-mar',
        financialGoal: saved.financialGoal || 'savings',
      })
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [currentUser])

  const update = (key) => (event) =>
    setFields((current) => ({ ...current, [key]: event.target.value }))

  const handleSave = () => {
    saveProfile(fields)
    toast({ message: 'Profile saved', type: 'success' })
  }

  const handleCancel = () => {
    fetchProfile().then((saved) => {
      setFields({
        fullName: saved.fullName || currentUser?.name?.trim() || '',
        email: saved.email || currentUser?.email || '',
        currency: saved.currency || 'INR',
        timezone: saved.timezone || 'IST',
        financialYear: saved.financialYear || 'apr-mar',
        financialGoal: saved.financialGoal || 'savings',
      })
    })
  }

  if (!loaded) return <SettingsCard title="Profile" subtitle="Your personal details." />

  return (
    <SettingsCard title="Profile" subtitle="Your personal details.">
      <SettingsRow label="Profile photo" hint="Stored locally with your data">
        <div className="settings-avatar-row">
          <span className="settings-avatar" aria-hidden="true">
            {userInitials}
          </span>
          <span className="settings-hint">{userName}</span>
        </div>
      </SettingsRow>
      <SettingsRow label="Full name" hint="Shown across WealthFlow">
        <input
          type="text"
          className="settings-input"
          aria-label="Full name"
          value={fields.fullName}
          onChange={update('fullName')}
        />
      </SettingsRow>
      <SettingsRow label="Email" hint="Used to sign in and for alerts">
        <input
          type="email"
          className="settings-input"
          aria-label="Email"
          value={fields.email}
          onChange={update('email')}
        />
      </SettingsRow>
      <SettingsRow label="Currency" hint="Default currency for amounts">
        <select
          className="settings-select"
          aria-label="Currency"
          value={fields.currency}
          onChange={update('currency')}
        >
          <option value="INR">₹ Indian Rupee (INR)</option>
          <option value="USD">$ US Dollar (USD)</option>
          <option value="EUR">€ Euro (EUR)</option>
          <option value="GBP">£ British Pound (GBP)</option>
        </select>
      </SettingsRow>
      <SettingsRow label="Timezone" hint="Used for due dates and reports">
        <select
          className="settings-select"
          aria-label="Timezone"
          value={fields.timezone}
          onChange={update('timezone')}
        >
          <option value="IST">(GMT+5:30) India Standard Time</option>
          <option value="GMT">(GMT+0:00) London</option>
          <option value="EST">(GMT−5:00) New York</option>
        </select>
      </SettingsRow>
      <SettingsRow label="Financial year" hint="Used for tax reports">
        <select
          className="settings-select"
          aria-label="Financial year"
          value={fields.financialYear}
          onChange={update('financialYear')}
        >
          <option value="apr-mar">April – March</option>
          <option value="jan-dec">January – December</option>
        </select>
      </SettingsRow>
      <SettingsRow label="Primary financial goal" hint="Helps tailor your insights">
        <select
          className="settings-select"
          aria-label="Primary financial goal"
          value={fields.financialGoal}
          onChange={update('financialGoal')}
        >
          <option value="savings">Build savings</option>
          <option value="debt">Manage debt</option>
          <option value="investments">Grow investments</option>
          <option value="networth">Understand net worth</option>
        </select>
      </SettingsRow>
      <div className="settings-actions">
        <button type="button" className="settings-btn" onClick={handleCancel}>
          Cancel
        </button>
        <button type="button" className="settings-btn primary" onClick={handleSave}>
          Save changes
        </button>
      </div>
    </SettingsCard>
  )
}
