import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Table from './Table.jsx'

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'amount', label: 'Amount' },
]
const rows = [
  { id: 1, name: 'Rent', amount: 18000 },
  { id: 2, name: 'Food', amount: 3000 },
]

describe('Table', () => {
  it('cycles sort direction on sortable header click', () => {
    render(<Table columns={columns} rows={rows} />)
    const header = screen.getByRole('columnheader', { name: /Name/ })
    const sortButton = screen.getByRole('button', { name: /Name/ })
    fireEvent.click(sortButton)
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    fireEvent.click(sortButton)
    expect(header).toHaveAttribute('aria-sort', 'descending')
    fireEvent.click(sortButton)
    expect(header).not.toHaveAttribute('aria-sort')
  })

  it('renders cell content', () => {
    render(<Table columns={columns} rows={rows} />)
    expect(screen.getByText('Rent')).toBeInTheDocument()
  })
})
