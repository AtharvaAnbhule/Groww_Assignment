import type { Config } from 'tailwindcss'

const config: Config = {
    darkMode: 'class',
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Dark theme colors
                dark: {
                    bg: {
                        primary: '#0a0a0f',
                        secondary: '#12121a',
                        card: '#1a1a24',
                        hover: '#22222e',
                    },
                    border: '#2a2a3a',
                    text: {
                        primary: '#ffffff',
                        secondary: '#8b8b9a',
                        muted: '#5a5a6a',
                    },
                },
                // Light theme colors
                light: {
                    bg: {
                        primary: '#f8f9fc',
                        secondary: '#ffffff',
                        card: '#ffffff',
                        hover: '#f1f3f9',
                    },
                    border: '#e2e8f0',
                    text: {
                        primary: '#1a1a2e',
                        secondary: '#64748b',
                        muted: '#94a3b8',
                    },
                },
                // Accent colors
                accent: {
                    green: '#00ff88',
                    'green-dim': '#00cc6a',
                    red: '#ff4757',
                    'red-dim': '#cc3a47',
                    blue: '#3b82f6',
                    purple: '#8b5cf6',
                    orange: '#f59e0b',
                    cyan: '#06b6d4',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            boxShadow: {
                'glow-green': '0 0 20px rgba(0, 255, 136, 0.3)',
                'glow-red': '0 0 20px rgba(255, 71, 87, 0.3)',
                'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -2px rgba(0, 0, 0, 0.2)',
                'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -4px rgba(0, 0, 0, 0.3)',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'scale-in': 'scaleIn 0.2s ease-out',
            },
            keyframes: {
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                scaleIn: {
                    '0%': { opacity: '0', transform: 'scale(0.95)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
            },
            backgroundImage: {
                'shimmer-gradient': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
            },
        },
    },
    plugins: [],
}
export default config
