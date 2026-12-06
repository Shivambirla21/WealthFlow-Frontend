import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Badge from './Badge.jsx'

describe('Badge', () => {
  it('renders tone-based content', () => {
    render(<Badge tone="success">Active</Badge>)
    expect(screen.getByText('Active')).toHaveClass('text-success-text')
  })
})
