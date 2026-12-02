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

export type HazardType = 'pothole' | 'flood' | 'landslide' | 'fallen_tree' | 'traffic' | 'other'

export interface HazardReport {
  id?: number
  type: HazardType
  description: string
  lat: number
  lng: number
  createdAt: number
  status: 'pending' | 'submitted'
  verified: false
}

export class EnavDB extends Dexie {
  savedPlaces!: Table<SavedPlace, number>
  downloadedRegions!: Table<DownloadedRegion, number>
  preferences!: Table<UserPreference, string>
  hazardReports!: Table<HazardReport, number>

  constructor() {
    super('enav')
    this.version(1).stores({
      savedPlaces: '++id, name, createdAt',
      downloadedRegions: '++id, regionId, name',
      preferences: 'key',
    })
    this.version(2).stores({
      savedPlaces: '++id, name, createdAt',
      downloadedRegions: '++id, regionId, name',
      preferences: 'key',
      hazardReports: '++id, type, createdAt, status',
    })
  }
}

export const db = new EnavDB()
