import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Popover from './Popover.jsx'

describe('Popover', () => {
  it('toggles content on trigger click', () => {
    render(
      <Popover trigger={<button type="button">Open</button>}>
        <p>Popover body</p>
      </Popover>,
    )
    expect(screen.queryByText('Popover body')).not.toBeInTheDocument()
    fireEvent.click(screen.getByText('Open'))
    expect(screen.getByText('Popover body')).toBeInTheDocument()
  })
})
