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
      <style>{`
        .page-skeleton {
          padding: 24px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .skeleton {
          border-radius: 8px;
          background: linear-gradient(
            90deg,
            var(--color-surface) 25%,
            var(--color-surface-hover) 50%,
            var(--color-surface) 75%
          );
          background-size: 200% 100%;
          animation: skeleton-shimmer 1.4s ease-in-out infinite;
        }
        @keyframes skeleton-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
        .skeleton-title {
          height: 28px;
          width: 220px;
          margin-bottom: 20px;
        }
        .skeleton-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 14px;
          margin-bottom: 24px;
        }
        .skeleton-card {
          height: 88px;
        }
        .skeleton-line {
          height: 14px;
          margin-bottom: 10px;
        }
        .skeleton-line.short {
          width: 60%;
        }
      `}</style>
    </div>
  )
}
