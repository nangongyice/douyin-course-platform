/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#0a0a0f',
        'brand-darker': '#06060b',
        'brand-card': '#12121a',
        'brand-border': '#1f1f2e',
        'brand-purple': '#8b5cf6',
        'brand-blue': '#3b82f6',
        'brand-cyan': '#06b6d4',
        'brand-pink': '#ec4899',
        'brand-red': '#ef4444',
        'brand-green': '#10b981',
        'brand-yellow': '#f59e0b',
        'brand-text': '#f0f0f5',
        'brand-text-secondary': '#8b8b9e',
        'brand-text-muted': '#5c5c70'
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #1a0a2e 0%, #0a0a0f 50%, #0a1628 100%)',
        'gradient-card': 'linear-gradient(145deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)',
        'gradient-purple': 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
        'gradient-pink': 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
        'gradient-gold': 'linear-gradient(135deg, #f59e0b 0%, #ec4899 100%)'
      },
      borderRadius: {
        'btn': '24px',
        'card': '16px'
      },
      boxShadow: {
        'glow-purple': '0 0 30px rgba(139, 92, 246, 0.3)',
        'glow-pink': '0 0 30px rgba(236, 72, 153, 0.3)',
        'glow-blue': '0 0 30px rgba(59, 130, 246, 0.3)',
        'card': '0 8px 32px rgba(0, 0, 0, 0.4)'
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 20s linear infinite'
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' }
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        }
      }
    }
  },
  plugins: []
}
