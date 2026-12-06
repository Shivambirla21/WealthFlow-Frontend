import { Link } from 'react-router-dom'

/*
 * NotFoundPage — proper 404 (plan 5.5). Rendered for unmatched routes
 * both inside and outside the authenticated shell.
 */
export default function NotFoundPage() {
  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/dashboard" className="not-found-link">
        Back to dashboard
      </Link>
      <style>{`
        .not-found {
          min-height: 60vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          text-align: center;
          padding: 24px;
        }
        .not-found h1 {
          font-size: 28px;
          margin: 0;
        }
        .not-found p {
          color: var(--color-text-muted);
          margin: 0;
        }
        .not-found-link {
          margin-top: 8px;
          padding: 10px 18px;
          border-radius: 10px;
          background: var(--color-primary);
          color: #fff;
          font-weight: 600;
          text-decoration: none;
        }
      `}</style>
    </div>
  )
}
