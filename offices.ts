type L3 = [string, string, string] // [English, Français, العربية]

// Coordinates are town-centre points (used only to sort offices by distance).
// To add a city or office, add one entry below. Nothing else needs to change.
export const CITIES = [
  { id: 'casablanca', lat: 33.57, lng: -7.59, n: ['Casablanca', 'Casablanca', 'الدار البيضاء'] as L3 },
  { id: 'mediouna', lat: 33.45, lng: -7.51, n: ['Mediouna', 'Médiouna', 'مديونة'] as L3 }
]

export interface Office { id: string; city: string; lat: number; lng: number; q: string; n: L3 }
export const OFFICES: Office[] = [
  { id: 'casa-anfa', city: 'casablanca', lat: 33.595, lng: -7.65, q: 'Arrondissement Anfa Casablanca', n: ['Anfa District', 'Arrondissement Anfa', 'مقاطعة أنفا'] },
  { id: 'casa-maarif', city: 'casablanca', lat: 33.575, lng: -7.635, q: 'Arrondissement Maârif Casablanca', n: ['Maarif District', 'Arrondissement Maârif', 'مقاطعة المعاريف'] },
  { id: 'casa-sidi-belyout', city: 'casablanca', lat: 33.595, lng: -7.615, q: 'Arrondissement Sidi Belyout Casablanca', n: ['Sidi Belyout District', 'Arrondissement Sidi Belyout', 'مقاطعة سيدي بليوط'] },
  { id: 'casa-ain-chock', city: 'casablanca', lat: 33.535, lng: -7.6, q: 'Arrondissement Aïn Chock Casablanca', n: ['Ain Chock District', 'Arrondissement Aïn Chock', 'مقاطعة عين الشق'] },
  { id: 'casa-ain-sebaa', city: 'casablanca', lat: 33.61, lng: -7.535, q: 'Arrondissement Aïn Sebaâ Casablanca', n: ['Ain Sebaa District', 'Arrondissement Aïn Sebaâ', 'مقاطعة عين السبع'] },
  { id: 'casa-hay-mohammadi', city: 'casablanca', lat: 33.585, lng: -7.56, q: 'Arrondissement Hay Mohammadi Casablanca', n: ['Hay Mohammadi District', 'Arrondissement Hay Mohammadi', 'مقاطعة الحي المحمدي'] },
  { id: 'casa-roches-noires', city: 'casablanca', lat: 33.598, lng: -7.585, q: 'Arrondissement Roches Noires Casablanca', n: ['Roches Noires District', 'Arrondissement Roches Noires', 'مقاطعة الصخور السوداء'] },
  { id: 'casa-hay-hassani', city: 'casablanca', lat: 33.56, lng: -7.675, q: 'Arrondissement Hay Hassani Casablanca', n: ['Hay Hassani District', 'Arrondissement Hay Hassani', 'مقاطعة الحي الحسني'] },
  { id: 'casa-ben-msick', city: 'casablanca', lat: 33.555, lng: -7.578, q: 'Arrondissement Ben M\'Sick Casablanca', n: ['Ben M\'Sick District', 'Arrondissement Ben M\'Sick', 'مقاطعة ابن امسيك'] },
  { id: 'casa-sbata', city: 'casablanca', lat: 33.54, lng: -7.56, q: 'Arrondissement Sbata Casablanca', n: ['Sbata District', 'Arrondissement Sbata', 'مقاطعة سباتة'] },
  { id: 'casa-sidi-bernoussi', city: 'casablanca', lat: 33.61, lng: -7.5, q: 'Arrondissement Sidi Bernoussi Casablanca', n: ['Sidi Bernoussi District', 'Arrondissement Sidi Bernoussi', 'مقاطعة سيدي البرنوصي'] },
  { id: 'casa-sidi-moumen', city: 'casablanca', lat: 33.585, lng: -7.5, q: 'Arrondissement Sidi Moumen Casablanca', n: ['Sidi Moumen District', 'Arrondissement Sidi Moumen', 'مقاطعة سيدي مومن'] },
  { id: 'casa-al-fida', city: 'casablanca', lat: 33.565, lng: -7.595, q: 'Arrondissement Al Fida Casablanca', n: ['Al Fida District', 'Arrondissement Al Fida', 'مقاطعة الفداء'] },
  { id: 'casa-mers-sultan', city: 'casablanca', lat: 33.575, lng: -7.605, q: 'Arrondissement Mers Sultan Casablanca', n: ['Mers Sultan District', 'Arrondissement Mers Sultan', 'مقاطعة مرس السلطان'] },
  { id: 'casa-moulay-rachid', city: 'casablanca', lat: 33.56, lng: -7.54, q: 'Arrondissement Moulay Rachid Casablanca', n: ['Moulay Rachid District', 'Arrondissement Moulay Rachid', 'مقاطعة مولاي رشيد'] },
  { id: 'casa-sidi-othmane', city: 'casablanca', lat: 33.55, lng: -7.555, q: 'Arrondissement Sidi Othmane Casablanca', n: ['Sidi Othmane District', 'Arrondissement Sidi Othmane', 'مقاطعة سيدي عثمان'] },
  { id: 'mediouna-commune', city: 'mediouna', lat: 33.45, lng: -7.51, q: 'Commune de Médiouna', n: ['Mediouna Commune Hall', 'Commune de Médiouna', 'جماعة مديونة'] }
]

export const mapsUrl = (o: Office) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q + ' Maroc')}`

// Straight-line distance in km, computed on the device
export const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const r = (x: number) => (x * Math.PI) / 180
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
