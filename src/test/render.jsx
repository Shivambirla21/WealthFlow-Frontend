import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import SettingsProvider from '../context/SettingsContext.jsx'
import ToastProvider from '../context/ToastContext.jsx'

// Fresh QueryClient per render so tests never share cache.
export function renderWithProviders(ui, { route = '/', withSettings = true } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const content = withSettings ? (
    <SettingsProvider>
      <ToastProvider>{ui}</ToastProvider>
    </SettingsProvider>
  ) : (
    ui
  )
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>
    </QueryClientProvider>,
  )
}
