/** @type {import('tailwindcss').Config} */

// 🎨 BRAND: Change 'accent' to your brand color.
// All NativeWind classes using bg-accent, text-accent, border-accent update automatically.
// Also update Theme.accent in lib/theme.ts to match.

module.exports = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#060608',
        accent: '#C8A96B',      // 🎨 BRAND: your primary accent color
        surface: '#0E0E14',
        surface2: '#14141C',
        muted: '#6b7280',
      },
    },
  },
  plugins: [],
}
