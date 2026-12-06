import { describe, expect, it } from 'vitest'
import { getConnectionErrorMessage } from './networkError.js'

describe('getConnectionErrorMessage', () => {
  it('returns a clear message for backend connection failures', () => {
    expect(getConnectionErrorMessage(new Error('Failed to fetch'))).toBe(
      'Unable to reach the server. Please check your connection or try again later.',
    )
  })

  it('returns a clear message for database-related errors', () => {
    expect(getConnectionErrorMessage(new Error('Database connection failed'))).toBe(
      'The server is currently unavailable. Please try again later.',
    )
  })
})
