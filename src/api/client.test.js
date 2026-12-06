import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import {
  collectionKey,
  emitStorageError,
  readJson,
  STORAGE_PREFIX,
  storageKeys,
  writeJson,
} from './storage.js'
import { localClient } from './client.js'

const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string().optional(),
})

beforeEach(() => {
  localStorage.clear()
})

describe('storage', () => {
  it('namespaces keys under wf:v1:', () => {
    expect(collectionKey('accounts')).toBe(`${STORAGE_PREFIX}accounts`)
    writeJson(collectionKey('accounts'), [{ id: '1' }])
    expect(localStorage.getItem('wf:v1:accounts')).toBe('[{"id":"1"}]')
    expect(storageKeys()).toContain('wf:v1:accounts')
  })

  it('returns fallback and emits storage-error on corrupt JSON', () => {
    const listener = vi.fn()
    window.addEventListener('storage-error', listener)
    localStorage.setItem('wf:v1:bad', '{not json')
    expect(readJson('wf:v1:bad', [])).toEqual([])
    expect(listener).toHaveBeenCalledOnce()
    window.removeEventListener('storage-error', listener)
  })

  it('emitStorageError dispatches a CustomEvent', () => {
    const listener = vi.fn()
    window.addEventListener('storage-error', listener)
    emitStorageError({ reason: 'test' })
    expect(listener).toHaveBeenCalledOnce()
    expect(listener.mock.calls[0][0].detail).toEqual({ reason: 'test' })
    window.removeEventListener('storage-error', listener)
  })
})

describe('localClient', () => {
  const make = () => localClient('widgets', itemSchema, { defaults: { kind: 'gadget' } })

  it('create assigns id + createdAt and validates', async () => {
    const client = make()
    const item = await client.create({ name: 'Sprocket' })
    expect(item.id).toBeTruthy()
    expect(item.createdAt).toBeTruthy()
    expect(await client.list()).toHaveLength(1)
  })

  it('create rejects schema violations', async () => {
    const client = make()
    await expect(client.create({ name: 42 })).rejects.toThrow()
  })

  it('get returns null for missing id', async () => {
    const client = make()
    expect(await client.get('nope')).toBeNull()
  })

  it('update merges patch, ignores id/createdAt override', async () => {
    const client = make()
    const item = await client.create({ name: 'Before' })
    const updated = await client.update(item.id, {
      name: 'After',
      id: 'hacked',
      createdAt: '1999-01-01T00:00:00.000Z',
    })
    expect(updated.name).toBe('After')
    expect(updated.id).toBe(item.id)
    expect(updated.createdAt).toBe(item.createdAt)
    expect(await client.update('missing', { name: 'x' })).toBeNull()
  })

  it('remove deletes and returns false when absent', async () => {
    const client = make()
    const item = await client.create({ name: 'Temp' })
    expect(await client.remove(item.id)).toBe(true)
    expect(await client.list()).toHaveLength(0)
    expect(await client.remove(item.id)).toBe(false)
  })

  it('list drops corrupt entries and emits storage-error', async () => {
    localStorage.setItem(
      collectionKey('widgets'),
      JSON.stringify([{ id: 'ok', name: 'Fine' }, { id: 'bad' }]),
    )
    const listener = vi.fn()
    window.addEventListener('storage-error', listener)
    const items = await make().list()
    expect(items).toHaveLength(1)
    expect(items[0].name).toBe('Fine')
    expect(listener).toHaveBeenCalled()
    window.removeEventListener('storage-error', listener)
  })
})
