/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          dark: "#070708",     // Obsidian dark
          card: "#141416",     // Slate charcoal
          accent: "#d4af37",   // Metallic gold
          accentLight: "#f3e5ab", // Champagne gold
          gold: "#d4af37",
          goldLight: "#f3e5ab",
          emerald: "#059669",
          rose: "#be123c",
        }
      },
      boxShadow: {
        // Claymorphism shadows
        'clay-card': '8px 8px 24px rgba(0, 0, 0, 0.6), inset -8px -8px 16px rgba(0, 0, 0, 0.4), inset 8px 8px 16px rgba(255, 255, 255, 0.05)',
        'clay-card-light': '8px 8px 24px rgba(0, 0, 0, 0.08), inset -8px -8px 16px rgba(0, 0, 0, 0.06), inset 8px 8px 16px rgba(255, 255, 255, 0.8)',
        'clay-btn': '4px 4px 12px rgba(0, 0, 0, 0.4), inset -4px -4px 8px rgba(0, 0, 0, 0.3), inset 4px 4px 8px rgba(255, 255, 255, 0.1)',
        'clay-btn-hover': '2px 2px 6px rgba(0, 0, 0, 0.4), inset -2px -2px 4px rgba(0, 0, 0, 0.3), inset 2px 2px 4px rgba(255, 255, 255, 0.1)',
        'clay-input': 'inset 3px 3px 6px rgba(0, 0, 0, 0.6), inset -3px -3px 6px rgba(255, 255, 255, 0.02), 1px 1px 2px rgba(255, 255, 255, 0.02)',
      }
    },
  },
  plugins: [],
}
