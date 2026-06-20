/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#120A22',
          900: '#1A1230',
          800: '#241A3F',
          700: '#2F2350',
        },
        magenta: {
          400: '#FF6FA8',
          500: '#FF3D8A',
          600: '#E01E6B',
        },
        cyan: {
          300: '#7FF6FF',
          400: '#3DEFFF',
          500: '#1ED4E8',
        },
        amber: {
          300: '#FFCB70',
          400: '#FFB23D',
          500: '#F4951C',
        },
        cream: '#FFF8F0',
        leo: {
          gold: '#F4A93B',
          dark: '#C97A1F',
        },
      },
      fontFamily: {
        display: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        body: ['"Nunito"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(255,61,138,0.35)',
        glowCyan: '0 0 40px rgba(61,239,255,0.35)',
        glowAmber: '0 0 40px rgba(255,178,61,0.4)',
      },
      backgroundImage: {
        stage: 'radial-gradient(circle at 50% 0%, rgba(255,61,138,0.18), transparent 55%), radial-gradient(circle at 15% 90%, rgba(61,239,255,0.12), transparent 50%), linear-gradient(180deg, #1A1230 0%, #120A22 100%)',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 0.6, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.06)' },
        },
        spinSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        floaty: 'floaty 4s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
        spinSlow: 'spinSlow 14s linear infinite',
      },
    },
  },
  plugins: [],
}

