/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        punk: {
          black: '#000000',
          'black-alt': '#0a0a0a',
          neon: '#00ff00',
          'neon-bright': '#00ff41',
          'neon-dim': '#00cc00',
          pink: '#ff0080',
          'pink-bright': '#ff1493',
          'pink-dim': '#cc0066',
          yellow: '#ffff00',
          'yellow-bright': '#ffff33',
          'yellow-dim': '#cccc00',
          purple: '#8000ff',
          'purple-bright': '#9933ff',
          'purple-dim': '#6600cc',
          red: '#ff0000',
          'red-bright': '#ff3333',
          'red-dim': '#cc0000',
          orange: '#ff6600',
          'orange-bright': '#ff7733',
          'orange-dim': '#cc5500',
        }
      },
      fontFamily: {
        'punk': ['Courier New', 'monospace'],
        'punk-alt': ['Impact', 'Arial Black', 'sans-serif'],
        'punk-script': ['Brush Script MT', 'cursive'],
      },
      fontSize: {
        'punk-xs': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.05em' }],
        'punk-sm': ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0.025em' }],
        'punk-base': ['1rem', { lineHeight: '1.5rem', letterSpacing: '0.025em' }],
        'punk-lg': ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '0.025em' }],
        'punk-xl': ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '0.025em' }],
        'punk-2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '0.025em' }],
        'punk-3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '0.025em' }],
        'punk-4xl': ['2.25rem', { lineHeight: '2.5rem', letterSpacing: '0.025em' }],
        'punk-5xl': ['3rem', { lineHeight: '1', letterSpacing: '0.025em' }],
        'punk-6xl': ['3.75rem', { lineHeight: '1', letterSpacing: '0.025em' }],
        'punk-7xl': ['4.5rem', { lineHeight: '1', letterSpacing: '0.025em' }],
        'punk-8xl': ['6rem', { lineHeight: '1', letterSpacing: '0.025em' }],
        'punk-9xl': ['8rem', { lineHeight: '1', letterSpacing: '0.025em' }],
      },
      boxShadow: {
        'punk-neon': '0 0 10px #00ff00, 0 0 20px #00ff00, 0 0 30px #00ff00',
        'punk-pink': '0 0 10px #ff0080, 0 0 20px #ff0080, 0 0 30px #ff0080',
        'punk-yellow': '0 0 10px #ffff00, 0 0 20px #ffff00, 0 0 30px #ffff00',
        'punk-purple': '0 0 10px #8000ff, 0 0 20px #8000ff, 0 0 30px #8000ff',
        'punk-red': '0 0 10px #ff0000, 0 0 20px #ff0000, 0 0 30px #ff0000',
        'punk-orange': '0 0 10px #ff6600, 0 0 20px #ff6600, 0 0 30px #ff6600',
        'punk-glow': '0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor',
      },
      animation: {
        'punk-pulse': 'punk-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'punk-bounce': 'punk-bounce 1s infinite',
        'punk-shake': 'punk-shake 0.5s ease-in-out',
        'punk-glow': 'punk-glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'punk-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'punk-bounce': {
          '0%, 100%': { transform: 'translateY(-25%)', animationTimingFunction: 'cubic-bezier(0.8,0,1,1)' },
          '50%': { transform: 'none', animationTimingFunction: 'cubic-bezier(0,0,0.2,1)' },
        },
        'punk-shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-2px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(2px)' },
        },
        'punk-glow': {
          '0%': { textShadow: '0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor' },
          '100%': { textShadow: '0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor' },
        },
      },
    },
  },
  plugins: [],
}
