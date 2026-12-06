import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Skeleton from './Skeleton.jsx'

describe('Skeleton', () => {
  it('renders a decorative pulse block', () => {
    const { container } = render(<Skeleton className="h-4 w-10" />)
    const el = container.firstChild
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('animate-pulse')
  })
})
