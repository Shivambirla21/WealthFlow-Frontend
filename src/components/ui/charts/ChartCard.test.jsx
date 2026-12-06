import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ChartCard from './ChartCard.jsx'

describe('ChartCard', () => {
  it('renders title and children', () => {
    render(
      <ChartCard title="Net Worth">
        <div>chart body</div>
      </ChartCard>,
    )
    expect(screen.getByText('Net Worth')).toBeInTheDocument()
    expect(screen.getByText('chart body')).toBeInTheDocument()
  })

  it('shows error state instead of children', () => {
    render(
      <ChartCard title="X" error="Boom">
        <div>chart body</div>
      </ChartCard>,
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByText('chart body')).not.toBeInTheDocument()
  })

  it('toggles to table view when table is provided', () => {
    render(
      <ChartCard title="X" table={<div>table data</div>}>
        <div>chart body</div>
      </ChartCard>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'View as table' }))
    expect(screen.getByText('table data')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'View chart' }))
    expect(screen.getByText('chart body')).toBeInTheDocument()
  })
})
