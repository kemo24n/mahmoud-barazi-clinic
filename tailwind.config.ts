import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // هوية عيادة نسق — أزرق مخضرّ عميق (الأساسي) مع نعناعي هادئ ورملي دافئ.
        // أسماء المفاتيح (orchid/rose/champagne) ثابتة لأنها مستخدمة في كل المكونات،
        // وقيمها هي التي تحدد الهوية: orchid = الأساسي، rose = النعناعي، champagne = الرملي.
        orchid: {
          50: '#EEF6F6',
          100: '#DAEDED',
          200: '#B5DBDB',
          300: '#84C0C2',
          400: '#4C9FA3',
          500: '#1D7B80',
          600: '#17676B',
          700: '#135357',
          800: '#0F4144',
          900: '#0A2D2F',
        },
        rose: {
          50: '#F3F9F7',
          100: '#E6F3EF',
          200: '#CFE8E0',
          300: '#B0D8CC',
          400: '#88C2B1',
          500: '#5FA894',
          600: '#478D7A',
          700: '#386F60',
        },
        champagne: {
          100: '#F6F1E8',
          200: '#ECE1CD',
          300: '#DCC7A5',
          400: '#C4A77A',
          500: '#8A6C44',
          600: '#715835',
        },
        canvas: '#F9FBFA',
        ink: '#1A2A2B',
        muted: '#5A6A6B',
        line: '#E1EBE9',
        ok: '#3F9A6E',
        warn: '#C99A4E',
        danger: '#C23F4A',
      },
      fontFamily: {
        sans: ['var(--font-arabic)', 'IBM Plex Sans Arabic', 'Tajawal', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(26,42,43,0.04), 0 8px 24px -12px rgba(29,123,128,0.20)',
        lift: '0 2px 4px rgba(26,42,43,0.04), 0 18px 40px -18px rgba(29,123,128,0.30)',
      },
      keyframes: {
        align: { '0%, 12%': { transform: 'translateY(var(--from-y)) rotate(var(--from-r))' }, '55%, 100%': { transform: 'none' } },
        wire: { '0%, 30%': { strokeDashoffset: '420' }, '70%, 100%': { strokeDashoffset: '0' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'none' } },
        shimmer: { '100%': { transform: 'translateX(-100%)' } },
      },
      animation: {
        rise: 'rise .5s cubic-bezier(.22,1,.36,1) both',
        align: 'align 3.2s cubic-bezier(.65,0,.35,1) both',
        wire: 'wire 3.2s cubic-bezier(.65,0,.35,1) both',
      },
    },
  },
  plugins: [],
};

export default config;
