/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e'
        },
        bark: {
          50: '#faf6f1',
          100: '#f1e9dd',
          200: '#e3d2bd',
          300: '#cfb393',
          400: '#b88f66',
          500: '#9c6f47',
          600: '#7e573a',
          700: '#5e4030',
          800: '#3f2b21',
          900: '#241712'
        }
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        'soft-lg': '0 10px 30px -12px rgba(2, 132, 199, 0.18)',
        'inset-hairline': 'inset 0 0 0 1px rgba(2, 132, 199, 0.12)'
      },
      backgroundImage: {
        'radar-grid':
          'radial-gradient(circle at 20% 0%, rgba(14,165,233,0.10), transparent 40%), radial-gradient(circle at 80% 100%, rgba(156,111,71,0.10), transparent 40%)',
        'soft-mesh':
          'linear-gradient(135deg, #ffffff 0%, #f0f9ff 50%, #faf6f1 100%)'
      },
      keyframes: {
        sweep: {
          '0%':   { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' }
        },
        ping2: {
          '0%':   { transform: 'scale(0.8)', opacity: '0.7' },
          '80%':  { transform: 'scale(1.6)', opacity: '0' },
          '100%': { transform: 'scale(1.6)', opacity: '0' }
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-4px)' }
        }
      },
      animation: {
        sweep: 'sweep 6s linear infinite',
        ping2: 'ping2 2.4s cubic-bezier(0, 0, 0.2, 1) infinite',
        floaty: 'floaty 4s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
