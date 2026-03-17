/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/lib/**/*.{js,ts,jsx,tsx,mdx}"
    ],
    theme: {
        extend: {
            colors: {
                board: {
                    bg: "#d4a44c",
                    border: "#8b5a2b",
                    line: "#5c4033"
                },
                gold: {
                    DEFAULT: "#d4a853",
                    soft: "#bfa04a",
                    glow: "rgba(212, 168, 83, 0.25)"
                },
                dark: {
                    primary: "#0f0d15",
                    secondary: "#1a1625",
                    card: "rgba(30, 25, 45, 0.85)"
                }
            },
            fontFamily: {
                serif: ['"Noto Serif SC"', 'Georgia', 'serif'],
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                'xl': '16px',
            }
        },
    },
    plugins: [],
};