/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'hsl(220 80% 50%)',
          50: 'hsl(220 80% 95%)',
          100: 'hsl(220 80% 90%)',
          200: 'hsl(220 80% 80%)',
          300: 'hsl(220 80% 70%)',
          400: 'hsl(220 80% 60%)',
          500: 'hsl(220 80% 50%)',
          600: 'hsl(220 80% 40%)',
          700: 'hsl(220 80% 30%)',
          800: 'hsl(220 80% 20%)',
          900: 'hsl(220 80% 10%)',
        },
        accent: {
          DEFAULT: 'hsl(140 60% 50%)',
          50: 'hsl(140 60% 95%)',
          100: 'hsl(140 60% 90%)',
          200: 'hsl(140 60% 80%)',
          300: 'hsl(140 60% 70%)',
          400: 'hsl(140 60% 60%)',
          500: 'hsl(140 60% 50%)',
          600: 'hsl(140 60% 40%)',
          700: 'hsl(140 60% 30%)',
          800: 'hsl(140 60% 20%)',
          900: 'hsl(140 60% 10%)',
        },
        bg: 'hsl(220 10% 98%)',
        surface: 'hsl(220 10% 100%)',
        text: {
          primary: 'hsl(220 10% 15%)',
          secondary: 'hsl(220 10% 40%)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
      },
      spacing: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
        'xxl': '24px',
      },
      boxShadow: {
        'card': '0 4px 12px hsla(220, 10%, 30%, 0.1)',
        'modal': '0 10px 32px hsla(220, 10%, 30%, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 250ms cubic-bezier(0.22,1,0.36,1)',
        'slide-up': 'slideUp 250ms cubic-bezier(0.22,1,0.36,1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}