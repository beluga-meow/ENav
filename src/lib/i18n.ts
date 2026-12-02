export type Lang = 'en' | 'fil'

const dict: Record<Lang, Record<string, string>> = {
  en: {
    map: 'Map', places: 'Places', fare: 'Fare', deliver: 'Deliver', fitness: 'Fitness',
    profile: 'Profile', reportHazard: 'Report hazard', online: 'Online', offline: 'Offline',
    searchDestination: 'Search destination',
  },
  fil: {
    map: 'Mapa', places: 'Mga Lugar', fare: 'Pasahe', deliver: 'Padala', fitness: 'Kalakasan',
    profile: 'Profile', reportHazard: 'I-report ang hazard', online: 'Online', offline: 'Offline',
    searchDestination: 'Maghanap ng destinasyon',
  },
}

export function t(lang: Lang, key: string): string {
  return dict[lang][key] ?? key
}
