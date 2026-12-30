export default {
  content: ['./index.html', './*.{ts,tsx}'],
  theme: { extend: {
    colors: {
      night: '#F8F6EF', panel: '#FFFEFA', raise: '#F1EEE5', line: '#E4DDCF',
      ink: '#183326', muted: '#68786D',
      green: { DEFAULT: '#26734D', dark: '#15583A', tint: '#E8F1E8' },
      gold: { DEFAULT: '#B58A3C', tint: '#F5EEDC' }
    },
    fontFamily: { sans: ['"IBM Plex Sans Arabic"', '"Noto Sans Tifinagh"', 'system-ui', 'sans-serif'] },
    boxShadow: { soft: '0 12px 32px rgba(28, 55, 39, .08)' }
  } }
}
