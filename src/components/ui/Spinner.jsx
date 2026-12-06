/*
 * Spinner — loading indicator.
 * Usage: <Spinner label="Loading" />
 */
export default function Spinner({ label = 'Loading', className = '' }) {
  return (
    <span role="status" aria-label={label} className={`inline-flex ${className}`}>
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <span className="sr-only">{label}</span>
    </span>
  )
}
