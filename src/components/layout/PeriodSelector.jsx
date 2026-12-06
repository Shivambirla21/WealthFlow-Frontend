import { useEffect, useRef, useState } from 'react'
import clsx from 'clsx'
import { PERIODS } from '../../domain/periods.js'
import { usePeriod } from '../../hooks/usePeriod.js'
import DateInput from '../ui/DateInput.jsx'

/*
 * PeriodSelector — global period dropdown (plan 5.4). Presets write
 * ?period=<key>; Custom reveals from/to date inputs and writes
 * ?period=custom&from=…&to=….
 */
export default function PeriodSelector() {
  const { period, setPeriod } = usePeriod()
  const [open, setOpen] = useState(false)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const rootRef = useRef(null)

  // Keep the custom inputs in sync when the URL period changes
  // (render-time state adjustment).
  const periodSig = `${period.key}|${period.startDate}|${period.endDate}`
  const [prevSig, setPrevSig] = useState(periodSig)
  if (periodSig !== prevSig) {
    setPrevSig(periodSig)
    if (period.key === 'custom') {
      setFrom(period.startDate)
      setTo(period.endDate)
    }
  }

  useEffect(() => {
    if (!open) return undefined
    const onDocClick = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const pick = (key) => {
    setPeriod(key)
    setOpen(false)
  }

  const applyCustom = () => {
    if (from && to && from <= to) {
      setPeriod('custom', { from, to })
      setOpen(false)
    }
  }

  const customValid = Boolean(from && to && from <= to)

  return (
    <div className="period-selector" ref={rootRef}>
      <button
        type="button"
        className="period-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {period.label}
        <span className="period-range" aria-hidden="true">
          {period.startDate === period.endDate
            ? period.startDate
            : `${period.startDate} – ${period.endDate}`}
        </span>
      </button>
      {open && (
        <div className="period-panel" role="menu" aria-label="Period">
          {PERIODS.filter((p) => p.key !== 'custom').map((p) => (
            <button
              key={p.key}
              type="button"
              role="menuitemradio"
              aria-checked={period.key === p.key}
              className={clsx('period-item', period.key === p.key && 'active')}
              onClick={() => pick(p.key)}
            >
              {p.label}
            </button>
          ))}
          <div className="period-custom">
            <span className="period-custom-label">Custom range</span>
            <div className="period-custom-inputs">
              <DateInput
                aria-label="From date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
              />
              <DateInput
                aria-label="To date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="period-apply"
              disabled={!customValid}
              onClick={applyCustom}
            >
              Apply
            </button>
          </div>
        </div>
      )}
      <style>{`
        .period-selector {
          position: relative;
          display: inline-flex;
        }
        .period-trigger {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: 1px solid var(--color-border);
          border-radius: 10px;
          background: var(--color-surface);
          color: var(--color-text);
          font: inherit;
          font-size: 13px;
          cursor: pointer;
          white-space: nowrap;
        }
        .period-trigger:hover {
          background: var(--color-surface-hover);
        }
        .period-range {
          color: var(--color-text-muted);
          font-size: 12px;
        }
        .period-panel {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          width: 240px;
          padding: 6px;
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 12px;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.35);
          z-index: var(--z-dropdown, 40);
        }
        .period-item {
          display: block;
          width: 100%;
          padding: 8px 10px;
          border: none;
          border-radius: 8px;
          background: transparent;
          color: var(--color-text);
          font: inherit;
          text-align: left;
          cursor: pointer;
        }
        .period-item:hover {
          background: var(--color-surface-hover);
        }
        .period-item.active {
          background: var(--color-primary-muted);
          color: var(--color-primary-text);
          font-weight: 600;
        }
        .period-custom {
          margin-top: 6px;
          padding-top: 8px;
          border-top: 1px solid var(--color-border);
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .period-custom-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--color-text-muted);
        }
        .period-custom-inputs {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .period-apply {
          padding: 7px 10px;
          border: none;
          border-radius: 8px;
          background: var(--color-primary);
          color: #fff;
          font: inherit;
          font-size: 13px;
          cursor: pointer;
        }
        .period-apply:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        @media (max-width: 640px) {
          .period-range {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}
