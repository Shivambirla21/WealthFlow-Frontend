import Button from './Button.jsx'

/*
 * ErrorState — error message with optional retry.
 * Usage: <ErrorState message="Couldn't load data" onRetry={refetch} />
 */
export default function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center"
      role="alert"
    >
      <p className="text-base font-semibold text-danger-text">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-2" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  )
}
