import { useContext } from 'react'
import { CURRENCY_SYMBOLS } from '../config/settings.js'
import { SettingsContext } from '../context/settings-context.js'
import { formatMoney, toPaise } from '../utils/money.js'

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettings must be used within a SettingsProvider')
  const { settings, updateSettings } = context
  const currencySymbol = CURRENCY_SYMBOLS[settings.currency] || settings.currency
  const numberLocale = settings.grouping === 'indian' ? 'en-IN' : 'en-US'

  // Convenience for components that still hold rupee amounts (not paise):
  // rounds to whole rupees, then formats via formatMoney.
  const format = (rupees) =>
    formatMoney(toPaise(Math.round(rupees)), {
      currency: currencySymbol,
      grouping: settings.grouping,
    })

  return {
    ...settings,
    currencySymbol,
    numberLocale,
    format,
    updateSettings,
  }
}
