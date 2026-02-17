/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'spotify-green': '#1db954',
                'spotify-black': '#191414',
                'spotify-white': '#ffffff',
                'spotify-grey': '#b3b3b3',
                'spotify-dark-grey': '#282828',
            },
            animation: {
                'float': 'float 3s ease-in-out infinite',
                'glow': 'glow 2s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                glow: {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.4)' },
                    '50%': { boxShadow: '0 0 30px rgba(139, 92, 246, 0.8)' },
                },
            },
        },
    },
    plugins: [],
}
