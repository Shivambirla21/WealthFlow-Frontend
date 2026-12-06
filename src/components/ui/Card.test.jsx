import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Card from './Card.jsx'

describe('Card', () => {
  it('renders children inside a surface container', () => {
    render(
      <Card>
        <p>Hello</p>
      </Card>,
    )
    expect(screen.getByText('Hello').parentElement).toHaveClass('bg-surface')
  })
})
