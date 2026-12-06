import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '../api/queryClient.js'
import AuthProvider from '../context/AuthContext.jsx'
import SettingsProvider from '../context/SettingsContext.jsx'
import ThemeProvider from '../context/ThemeContext.jsx'
import ToastProvider from '../context/ToastContext.jsx'
import SnapshotSync from '../components/SnapshotSync.jsx'
import AppRoutes from './AppRoutes.jsx'

/*
 * App — providers only (plan 5.5). All routing lives in AppRoutes.jsx.
 */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <SettingsProvider>
              <SnapshotSync />
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </SettingsProvider>
          </QueryClientProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
