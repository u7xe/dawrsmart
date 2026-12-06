import type { At } from './services'
type L3 = [string, string, string] // [English, Français, العربية]

// Coordinates are town-centre points (used only to sort offices by distance).
// To add a city or office, add one entry below. Nothing else needs to change.
export const CITIES = [
  { id: 'casablanca', lat: 33.57, lng: -7.59, n: ['Casablanca', 'Casablanca', 'الدار البيضاء'] as L3 },
  { id: 'mediouna', lat: 33.45, lng: -7.51, n: ['Mediouna', 'Médiouna', 'مديونة'] as L3 },
  { id: 'mohammedia', lat: 33.69, lng: -7.38, n: ['Mohammedia', 'Mohammedia', 'المحمدية'] as L3 },
  { id: 'nouaceur', lat: 33.37, lng: -7.58, n: ['Nouaceur', 'Nouaceur', 'النواصر'] as L3 }
]

// kind = which service type the office handles (see "at" in services.ts)
// generic = a map-search entry (not one exact place); it is never picked as "nearest"
export interface Office { id: string; city: string; kind: At; lat: number; lng: number; q: string; n: L3; generic?: boolean }
type Base = Omit<Office, 'kind'>

// 1) Communes and districts (civil status, legalization, certified copies)
const COMMUNES: Base[] = [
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
  { id: 'mechouar', city: 'casablanca', lat: 33.576, lng: -7.61, q: 'Commune Mechouar casablanca', n: ['Mechouar Commune', 'Commune de Mechouar', 'جماعة المشور'] },
  { id: 'mohammedia-ville', city: 'mohammedia', lat: 33.686, lng: -7.383, q: 'Commune Mohammedia mohammedia', n: ['Mohammedia Commune', 'Commune de Mohammedia', 'جماعة المحمدية'] },
  { id: 'ain-harrouda', city: 'mohammedia', lat: 33.637, lng: -7.448, q: 'Commune Ain Harrouda mohammedia', n: ['Ain Harrouda Commune', 'Commune de Ain Harrouda', 'جماعة عين حرودة'] },
  { id: 'bni-yakhlef', city: 'mohammedia', lat: 33.665, lng: -7.3, q: 'Commune Bni Yakhlef mohammedia', n: ['Bni Yakhlef Commune', 'Commune de Bni Yakhlef', 'جماعة بني يخلف'] },
  { id: 'ech-challalate', city: 'mohammedia', lat: 33.63, lng: -7.42, q: 'Commune Echallalate mohammedia', n: ['Echallalate Commune', 'Commune de Echallalate', 'جماعة الشلالات'] },
  { id: 'sidi-moussa-ben-ali', city: 'mohammedia', lat: 33.6, lng: -7.32, q: 'Commune Sidi Moussa Ben Ali mohammedia', n: ['Sidi Moussa Ben Ali Commune', 'Commune de Sidi Moussa Ben Ali', 'جماعة سيدي موسى بن علي'] },
  { id: 'sidi-moussa-majdoub', city: 'mohammedia', lat: 33.705, lng: -7.33, q: 'Commune Sidi Moussa El Majdoub mohammedia', n: ['Sidi Moussa El Majdoub Commune', 'Commune de Sidi Moussa El Majdoub', 'جماعة سيدي موسى المجدوب'] },
  { id: 'bouskoura', city: 'nouaceur', lat: 33.449, lng: -7.649, q: 'Commune Bouskoura nouaceur', n: ['Bouskoura Commune', 'Commune de Bouskoura', 'جماعة بوسكورة'] },
  { id: 'dar-bouazza', city: 'nouaceur', lat: 33.515, lng: -7.815, q: 'Commune Dar Bouazza nouaceur', n: ['Dar Bouazza Commune', 'Commune de Dar Bouazza', 'جماعة دار بوعزة'] },
  { id: 'nouaceur-ville', city: 'nouaceur', lat: 33.367, lng: -7.58, q: 'Commune Nouaceur nouaceur', n: ['Nouaceur Commune', 'Commune de Nouaceur', 'جماعة النواصر'] },
  { id: 'oulad-azzouz', city: 'nouaceur', lat: 33.46, lng: -7.75, q: 'Commune Oulad Azzouz nouaceur', n: ['Oulad Azzouz Commune', 'Commune de Oulad Azzouz', 'جماعة أولاد عزوز'] },
  { id: 'oulad-salah', city: 'nouaceur', lat: 33.42, lng: -7.6, q: 'Commune Oulad Salah nouaceur', n: ['Oulad Salah Commune', 'Commune de Oulad Salah', 'جماعة أولاد صالح'] },
  { id: 'tit-mellil', city: 'mediouna', lat: 33.553, lng: -7.486, q: 'Commune Tit Mellil mediouna', n: ['Tit Mellil Commune', 'Commune de Tit Mellil', 'جماعة تيط مليل'] },
  { id: 'lahraouyine', city: 'mediouna', lat: 33.53, lng: -7.53, q: 'Commune Lahraouyine mediouna', n: ['Lahraouyine Commune', 'Commune de Lahraouyine', 'جماعة الهراويين'] },
  { id: 'majjatia', city: 'mediouna', lat: 33.47, lng: -7.58, q: 'Commune Al Majjatia Oulad Taleb mediouna', n: ['Al Majjatia Oulad Taleb Commune', 'Commune de Al Majjatia Oulad Taleb', 'جماعة المجاطية أولاد الطالب'] },
  { id: 'sidi-hajjaj', city: 'mediouna', lat: 33.48, lng: -7.43, q: 'Commune Sidi Hajjaj Oued Hassar mediouna', n: ['Sidi Hajjaj Oued Hassar Commune', 'Commune de Sidi Hajjaj Oued Hassar', 'جماعة سيدي حجاج واد حصار'] },
  { id: 'mediouna-commune', city: 'mediouna', lat: 33.45, lng: -7.51, q: 'Commune de Médiouna', n: ['Mediouna Commune Hall', 'Commune de Médiouna', 'جماعة مديونة'] }
]

// 2) Local authority (annexe administrative): generated for every area above.
// Used for residence certificates, passports and electoral registration.
const AUTHORITY: Office[] = COMMUNES.map(o => ({
  ...o,
  id: 'auth-' + o.id,
  kind: 'caidat' as At,
  q: 'Annexe administrative ' + o.q.replace(/^(Arrondissement|Commune de|Commune)\s+/, ''),
  n: [
    'Local authority, ' + o.n[0].replace(/ (District|Commune Hall|Commune)$/, ''),
    'Autorité locale, ' + o.n[1].replace(/^(Arrondissement|Commune de) /, ''),
    'السلطة المحلية، ' + o.n[2].replace(/^(مقاطعة|جماعة) /, '')
  ] as L3
}))

// 3) Police, court, NARSA, tax: one entry each (Casablanca only for now).
// The map button opens a Google Maps search, so no street address is written here.
// To add more, copy a line and change the city, name and search text.
const OTHER: Office[] = [
  { id: 'casa-police-ain-chock', city: 'casablanca', kind: 'police', lat: 33.5409, lng: -7.594, q: 'Centre d’enregistrement des données identitaires Ain Chock Casablanca', n: ['Police ID centre, Ain Chock', 'Centre d’identité, Aïn Chock', 'مركز البطاقة الوطنية، عين الشق'] },
  { id: 'casa-police-ain-sebaa', city: 'casablanca', kind: 'police', lat: 33.6, lng: -7.545, q: 'Centre d’Enregistrement des Données et Titres Identitaires Aïn Sebaâ Hay Mohammadi Casablanca', n: ['Police ID centre, Ain Sebaa and Hay Mohammadi', 'Centre d’identité, Aïn Sebaâ et Hay Mohammadi', 'مركز البطاقة الوطنية، عين السبع والحي المحمدي'] },
  { id: 'casa-police-id', city: 'casablanca', kind: 'police', generic: true, lat: 33.57, lng: -7.59, q: 'Centre d’enregistrement des données identitaires CNIE Casablanca', n: ['Other police ID centres, Casablanca (map search)', 'Autres centres d’identité, Casablanca (recherche sur la carte)', 'مراكز أخرى للبطاقة الوطنية، الدار البيضاء (بحث بالخريطة)'] },
  { id: 'casa-court', city: 'casablanca', kind: 'court', lat: 33.57, lng: -7.59, q: 'Tribunal de première instance Casablanca', n: ['Court of first instance, Casablanca', 'Tribunal de première instance, Casablanca', 'المحكمة الابتدائية، الدار البيضاء'] },
  { id: 'casa-narsa', city: 'casablanca', kind: 'narsa', lat: 33.57, lng: -7.59, q: 'Agence NARSA Casablanca', n: ['NARSA agency, Casablanca', 'Agence NARSA, Casablanca', 'وكالة NARSA، الدار البيضاء'] },
  { id: 'casa-tax', city: 'casablanca', kind: 'tax', lat: 33.57, lng: -7.59, q: 'Direction des impôts Casablanca', n: ['Tax office, Casablanca', 'Direction des impôts, Casablanca', 'مديرية الضرائب، الدار البيضاء'] }
]

export const OFFICES: Office[] = [
  ...COMMUNES.map(o => ({ ...o, kind: 'commune' as At })),
  ...AUTHORITY,
  ...OTHER
]

export const mapsUrl = (o: Office) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q + ' Maroc')}`

// Straight-line distance in km, computed on the device
export const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const r = (x: number) => (x * Math.PI) / 180
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2
  return 6371 * 2 * Math.asin(Math.sqrt(h))
}
