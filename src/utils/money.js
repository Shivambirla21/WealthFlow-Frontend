// Money is always integer paise. These helpers are the only place
// rupees <-> paise conversion and money formatting happen.

export function toPaise(rupees) {
  const value = typeof rupees === 'string' ? rupees.replace(/[,\s]/g, '') : rupees
  const num = Number(value)
  if (!Number.isFinite(num)) {
    throw new TypeError(`toPaise: expected a finite number, got ${String(rupees)}`)
  }
  // toFixed(6) strips binary float noise (1.005 * 100 = 100.4999…) before rounding
  return Math.round(Number((num * 100).toFixed(6)))
}

export function fromPaise(paise) {
  if (!Number.isInteger(paise)) {
    throw new TypeError(`fromPaise: expected integer paise, got ${String(paise)}`)
  }
  return paise / 100
}

function groupIndian(digits) {
  // 12345678 -> 1,23,456,78 style: last 3 digits, then groups of 2
  if (digits.length <= 3) return digits
  const last3 = digits.slice(-3)
  const rest = digits.slice(0, -3)
  const groups = []
  for (let i = rest.length; i > 0; i -= 2) {
    groups.unshift(rest.slice(Math.max(0, i - 2), i))
  }
  return [...groups, last3].join(',')
}

function groupInternational(digits) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

function formatNumber(paise, { grouping, compact }) {
  const abs = String(Math.abs(paise)).padStart(3, '0')
  const rupeesDigits = abs.slice(0, -2)
  const paiseDigits = abs.slice(-2)

  if (compact) {
    const rupees = Math.abs(paise) / 100
    const formatted = new Intl.NumberFormat('en-IN', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(rupees)
    return formatted
  }

  const grouped =
    grouping === 'indian' ? groupIndian(rupeesDigits) : groupInternational(rupeesDigits)
  return paiseDigits === '00' ? grouped : `${grouped}.${paiseDigits}`
}

export function formatMoney(
  paise,
  { currency = '₹', grouping = 'indian', signed = false, compact = false } = {},
) {
  if (!Number.isInteger(paise)) {
    throw new TypeError(`formatMoney: expected integer paise, got ${String(paise)}`)
  }
  const text = formatNumber(paise, { grouping, compact })
  const sign = paise < 0 ? '−' : signed && paise > 0 ? '+' : ''
  return `${sign}${currency}${text}`
}
