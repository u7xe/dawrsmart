export default {
  content: ['./index.html', './*.{ts,tsx}'],
  theme: { extend: {
    colors: { night: '#080E0A', panel: '#0E1711', raise: '#132019', line: '#1E2C23', ink: '#EAF1EC', muted: '#8DA096',
      green: { DEFAULT: '#2BAA66', dark: '#1B8A50', tint: '#0F2A1B' }, gold: { DEFAULT: '#C8A35B', tint: '#2A2314' } },
    fontFamily: { sans: ['"IBM Plex Sans Arabic"', '"Noto Sans Tifinagh"', 'system-ui', 'sans-serif'] }
  } }
}
