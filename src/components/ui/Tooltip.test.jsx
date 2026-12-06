import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Tooltip from './Tooltip.jsx'

describe('Tooltip', () => {
  it('renders tooltip content for the wrapped control', () => {
    render(
      <Tooltip content="Net worth over time">
        <button type="button">Info</button>
      </Tooltip>,
    )
    expect(screen.getByRole('tooltip')).toHaveTextContent('Net worth over time')
  })
})
