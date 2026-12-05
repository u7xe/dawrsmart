type L3 = [string, string, string] // [English, Français, العربية]

// Coordinates are town-centre points (used only to sort offices by distance).
// To add a city or office, add one entry below. Nothing else needs to change.
export const CITIES = [
  { id: 'mediouna', lat: 33.45, lng: -7.51, n: ['Mediouna', 'Médiouna', 'مديونة'] as L3 }
]

export interface Office { id: string; city: string; lat: number; lng: number; q: string; n: L3 }
export const OFFICES: Office[] = [
  { id: 'mediouna-commune', city: 'mediouna', lat: 33.45, lng: -7.51, q: 'Commune de Médiouna', n: ['Mediouna Commune Hall', 'Commune de Médiouna', 'جماعة مديونة'] }
]

export const mapsUrl = (o: Office) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q + ' Maroc')}`

// Straight-line distance in km, computed on the device
export const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const r = (x: number) => (x * Math.PI) / 180
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
