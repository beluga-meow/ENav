import 'fake-indexeddb/auto'
import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '../src/lib/db'

describe('EnavDB', () => {
  beforeEach(async () => {
    await db.savedPlaces.clear()
    await db.downloadedRegions.clear()
    await db.preferences.clear()
  })

  it('saves and counts a place', async () => {
    await db.savedPlaces.add({ name: 'Home', lat: 14.5, lng: 121.0, createdAt: Date.now() })
    expect(await db.savedPlaces.count()).toBe(1)
  })

  it('stores downloaded region metadata', async () => {
    await db.downloadedRegions.add({ regionId: 'mm-1', name: 'Metro Manila', version: '1.0', sizeBytes: 1000, downloadedAt: Date.now() })
    const r = await db.downloadedRegions.where('regionId').equals('mm-1').first()
    expect(r?.name).toBe('Metro Manila')
  })
})

describe('EnavDB preferences', () => {
  beforeEach(async () => {
    await db.preferences.clear()
  })

  it('saves and reads a preference by key', async () => {
    await db.preferences.put({ key: 'theme', value: 'dark' })
    const p = await db.preferences.get('theme')
    expect(p?.value).toBe('dark')
  })

  it('updates an existing preference', async () => {
    await db.preferences.put({ key: 'theme', value: 'dark' })
    await db.preferences.put({ key: 'theme', value: 'light' })
    const p = await db.preferences.get('theme')
    expect(p?.value).toBe('light')
    expect(await db.preferences.count()).toBe(1)
  })

  it('deletes a preference', async () => {
    await db.preferences.put({ key: 'theme', value: 'dark' })
    await db.preferences.delete('theme')
    expect(await db.preferences.get('theme')).toBeUndefined()
  })
})
