import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Drawer from './Drawer.jsx'

describe('Drawer', () => {
  it('renders a labelled dialog', () => {
    render(
      <Drawer isOpen onClose={() => {}} title="Filters">
        <p>Panel</p>
      </Drawer>,
    )
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    expect(screen.getByText('Panel')).toBeInTheDocument()
  })
})
