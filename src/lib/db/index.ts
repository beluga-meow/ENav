import Dexie, { type Table } from 'dexie'

export interface SavedPlace {
  id?: number
  name: string
  lat: number
  lng: number
  createdAt: number
}

export interface DownloadedRegion {
  id?: number
  regionId: string
  name: string
  version: string
  sizeBytes: number
  downloadedAt: number
}

export interface UserPreference {
  key: string
  value: string
}

export class EnavDB extends Dexie {
  savedPlaces!: Table<SavedPlace, number>
  downloadedRegions!: Table<DownloadedRegion, number>
  preferences!: Table<UserPreference, string>

  constructor() {
    super('enav')
    this.version(1).stores({
      savedPlaces: '++id, name, createdAt',
      downloadedRegions: '++id, regionId, name',
      preferences: 'key',
    })
  }
}

export const db = new EnavDB()
