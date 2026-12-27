/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FDF2F3',
          100: '#F9E0E2',
          200: '#F0BFC4',
          300: '#DF9AA2',
          400: '#C8757F',
          500: '#AD4555',
          600: '#8F2C3E',
          700: '#761F31',
          800: '#651828',
          900: '#4E1220',
        },
        ink: {
          50: '#F8F5F5',
          100: '#EAE3E4',
          200: '#D7CCCE',
          300: '#B5A5A9',
          400: '#897278',
          500: '#6C565C',
          600: '#563F46',
          700: '#403037',
          800: '#302329',
          900: '#241B20',
        },
        // Retain the legacy utility names while aligning them with the red system.
        lime: {
          50: '#FDF2F3',
          100: '#F9E0E2',
          200: '#F0BFC4',
          300: '#DF9AA2',
          400: '#C8757F',
          500: '#AD4555',
          600: '#8F2C3E',
          700: '#761F31',
          800: '#651828',
          900: '#4E1220',
        },
        teal: {
          50: '#FDF2F3',
          100: '#F9E0E2',
          200: '#F0BFC4',
          300: '#DF9AA2',
          400: '#C8757F',
          500: '#AD4555',
          600: '#8F2C3E',
          700: '#761F31',
          800: '#651828',
          900: '#4E1220',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Avenir Next', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px rgba(45, 16, 24, 0.055), 0 2px 6px rgba(45, 16, 24, 0.035)',
        float: '0 18px 50px rgba(30, 10, 16, 0.18)',
      },
    },
  },
  plugins: [],
}
