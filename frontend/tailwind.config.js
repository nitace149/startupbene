/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // ── Typography ──────────────────────────────────────
      fontFamily: {
        display: ["'Playfair Display', serif"],
        body: ["'DM Sans', sans-serif"],
        mono: ["'JetBrains Mono', monospace"]
      },
      // ── Colour Palette ──────────────────────────────────
      colors: {
        // Deep navy base
        slate: {
          950: '#0a0e1a',
          900: '#111827',
          800: '#1a2236',
          700: '#243044',
          600: '#374869',
          500: '#4d6080',
          400: '#7b8fa8',
          300: '#a8b8cc',
          200: '#cbd5e0',
          100: '#e2e8f0',
          50: '#f1f5f9'
        },
        // Accent: electric teal
        accent: {
          50: '#edfffe',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a'
        },
        // Secondary warm amber
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706'
        },
        // Status colours
        emerald: {
          400: '#34d399',
          500: '#10b981'
        },
        rose: {
          400: '#fb7185',
          500: '#f43f5e'
        }
      },
      // ── Shadows ────────────────────────────────────────
      boxShadow: {
        'glow-accent': '0 0 30px rgba(20, 184, 166, 0.25)',
        'glow-accent-sm': '0 0 12px rgba(20, 184, 166, 0.2)',
        'card': '0 4px 24px rgba(10, 14, 26, 0.4)',
        'card-hover': '0 8px 40px rgba(10, 14, 26, 0.5)'
      },
      // ── Animations ─────────────────────────────────────
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite linear',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'fade-in': 'fadeIn 0.4s ease-out forwards'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' }
        }
      },
      // ── Spacing ────────────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem'
      },
      // ── Border radius ──────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem'
      }
    }
  },
  plugins: []
};
