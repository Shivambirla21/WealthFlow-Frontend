/*
 * PageSkeleton — Suspense fallback for lazy routes (plan 5.5).
 * Neutral pulse blocks matching the app background; respects
 * prefers-reduced-motion via base.css.
 */
export default function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-label="Loading page">
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-cards">
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
        <div className="skeleton skeleton-card" />
      </div>
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line short" />
    </div>
  )
}
