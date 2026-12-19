/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '475px',
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        border: 'hsl(var(--border))',
        ring: 'hsl(var(--ring))',
        primary: '#0fbd49',
        'primary-dark': '#0A2E18',
        'gold-accent': '#D4AF37',
        'accent-gold': '#C5A065',
        'background-light': '#f8fcf9',
        'background-dark': '#051109',
        'surface-light': '#ffffff',
        'surface-dark': '#0d2115',
        'forest-dark': '#0d1b12',
        'forest-light': '#1a3322',
        'luxury-green': '#1a3c2e',
        'muted-gold': '#c5b358',
        secondary: '#102216',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        lg: '0.5rem',
        xl: '0.75rem',
        full: '9999px',
      },
    },
  },
  plugins: [],
};
