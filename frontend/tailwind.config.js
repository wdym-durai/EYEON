/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces — midnight navy & graphite
        'sg-bg':        '#070b14',
        'sg-dark':      '#0b0f1c',
        'sg-panel':      '#101725',
        'sg-elevated':   '#162033',
        'sg-hover':      '#1b2740',
        // Borders — soft blue-grey
        'sg-border':    '#1c2940',
        'sg-border-2':  '#263652',
        // Text
        'sg-text':       '#e6edf7',
        'sg-muted':      '#7c8db0',
        'sg-subtle':     '#44536f',
        // Accents — electric cyan / blue
        'sg-accent':     '#22d3ee',
        'sg-accent-dim': '#0e7490',
        // Severity
        'sg-critical': '#f87171',
        'sg-high':     '#fb923c',
        'sg-medium':   '#fbbf24',
        'sg-low':      '#60a5fa',
        // Status
        'sg-verified': '#34d399',
        'sg-open':     '#fb923c',
        'sg-dismissed':'#8b9bb8',
        'sg-review':   '#a78bfa',
        'ring-brand':  '#3b82f6',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-cyan':   '0 0 24px rgba(34,211,238,0.18), inset 0 1px 0 rgba(255,255,255,0.04)',
        'glow-red':    '0 0 24px rgba(248,113,113,0.18)',
        'glow-green':  '0 0 24px rgba(52,211,153,0.18)',
        'panel':       '0 1px 2px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.03)',
        'card':        '0 8px 24px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.03)',
        'elevated':    '0 16px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04)',
        'inner-glow':  'inset 0 0 20px rgba(34,211,238,0.05)',
      },
      backgroundImage: {
        'aurora':     'radial-gradient(ellipse 80% 50% at 20% -10%, rgba(59,130,246,0.13), transparent), radial-gradient(ellipse 60% 40% at 85% -5%, rgba(139,92,246,0.10), transparent)',
        'panel-glass': 'linear-gradient(160deg, rgba(255,255,255,0.035), rgba(255,255,255,0) 45%)',
        'accent-grad': 'linear-gradient(135deg, #22d3ee, #3b82f6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in':    'fadeIn 0.25s ease-out',
        'slide-in':   'slideIn 0.25s ease-out',
        'slide-up':   'slideUp 0.3s ease-out',
        'aurora-drift': 'auroraDrift 18s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-8px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        auroraDrift: {
          '0%':   { backgroundPosition: '0% 0%' },
          '100%': { backgroundPosition: '30% 15%' },
        },
      },
    },
  },
  plugins: [],
};
