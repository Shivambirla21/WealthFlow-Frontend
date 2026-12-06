import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import AppShell from './AppShell.jsx'
import PageContainer from './PageContainer.jsx'
import PageHeader from './PageHeader.jsx'
import ThemeProvider from '../../context/ThemeContext.jsx'
import SettingsProvider from '../../context/SettingsContext.jsx'
import { AuthContext } from '../../context/auth-context.js'

const authValue = {
  userName: 'Test User',
  userInitials: 'TU',
  signOut: () => {},
  user: null,
  loading: false,
}

function renderShell(ui) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <SettingsProvider>
            <AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>
          </SettingsProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  )
}

describe('AppShell', () => {
  it('renders skip link, sidebar and main landmark', () => {
    renderShell(
      <AppShell sidebar={<nav aria-label="Main">nav</nav>}>
        <p>page content</p>
      </AppShell>,
    )
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main')
    const main = screen.getByRole('main')
    expect(main).toHaveAttribute('id', 'main')
    expect(main).toHaveTextContent('page content')
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })
})

describe('PageContainer', () => {
  it('renders children in a container', () => {
    const { container } = render(
      <PageContainer>
        <span>hi</span>
      </PageContainer>,
    )
    expect(container.querySelector('.page-container')).toHaveTextContent('hi')
  })
})

describe('PageHeader', () => {
  it('renders a header landmark with h1, subtitle and add button', () => {
    renderShell(
      <PageHeader
        title="Budgets"
        subtitle="Plan spending"
        showSearch={false}
        showAddButton
        addButtonText="Create budget"
        onAddClick={() => {}}
      />,
    )
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Budgets' })).toBeInTheDocument()
    expect(screen.getByText('Plan spending')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '+ Create budget' })).toBeInTheDocument()
  })

  it('hides search and add button when disabled', () => {
    renderShell(<PageHeader title="Insights" showSearch={false} showAddButton={false} />)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /\+/ })).not.toBeInTheDocument()
  })
})
