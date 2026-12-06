import { Component } from 'react'
import Button from '../ui/Button.jsx'

/*
 * RouteErrorBoundary — per-route error boundary (plan 5.5).
 * Class component is required: React error boundaries cannot be
 * implemented with hooks. Catches render errors in its subtree and
 * offers a retry that resets the boundary.
 */
export default class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="route-error" role="alert">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message || 'An unexpected error occurred.'}</p>
          <Button onClick={() => this.setState({ error: null })}>Try again</Button>
        </div>
      )
    }
    return this.props.children
  }
}
