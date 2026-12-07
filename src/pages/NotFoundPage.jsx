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
    </div>
  )
}
