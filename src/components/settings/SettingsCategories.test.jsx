import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import SettingsCategories from './SettingsCategories.jsx'
import { categories } from '../../api/categories.js'
import { renderWithProviders } from '../../test/render.jsx'

async function seed() {
  await categories.create({ name: 'Food', kind: 'expense', icon: '🍔', color: '#14B8A6' })
}

describe('SettingsCategories', () => {
  beforeEach(async () => {
    const all = await categories.list()
    await Promise.all(all.map((c) => categories.remove(c.id)))
    await seed()
  })

  it('lists categories from the data layer', async () => {
    renderWithProviders(<SettingsCategories />)
    expect(await screen.findByText('Food')).toBeInTheDocument()
  })

  it('shows empty state when there are no categories', async () => {
    const all = await categories.list()
    await Promise.all(all.map((c) => categories.remove(c.id)))
    renderWithProviders(<SettingsCategories />)
    expect(await screen.findByText('No categories yet.')).toBeInTheDocument()
  })

  it('creates a category through the modal form', async () => {
    renderWithProviders(<SettingsCategories />)
    fireEvent.click(await screen.findByRole('button', { name: '+ New category' }))
    fireEvent.change(await screen.findByLabelText('Category name'), {
      target: { value: 'Travel' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add category' }))
    await waitFor(async () => {
      const all = await categories.list()
      expect(all.some((c) => c.name === 'Travel')).toBe(true)
    })
  })

  it('edits an existing category', async () => {
    renderWithProviders(<SettingsCategories />)
    fireEvent.click(await screen.findByText('Food'))
    const input = await screen.findByLabelText('Category name')
    fireEvent.change(input, { target: { value: 'Food & Dining' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(async () => {
      const all = await categories.list()
      expect(all.some((c) => c.name === 'Food & Dining')).toBe(true)
    })
  })
})
