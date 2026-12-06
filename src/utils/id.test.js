import { describe, expect, it } from 'vitest'
import { newId } from './id.js'

describe('newId', () => {
  it('returns unique RFC-4122 UUIDs', () => {
    const a = newId()
    const b = newId()
    expect(a).not.toBe(b)
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
  })
})
