/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#00f2ff",
          secondary: "#00ff88",
          accent: "#ff00ff",
        },
        bg: {
          dark: "#020817",
          panel: "rgba(2, 8, 23, 0.7)",
        }
      },
      fontFamily: {
        space: ["'Space Grotesk'", "sans-serif"],
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        }
      },
      backgroundImage: {
        'grid-pattern': "linear-gradient(rgba(0, 242, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 242, 255, 0.03) 1px, transparent 1px)",
      }
    }
  },
  plugins: [
    require("tailwindcss-animate"),
  ]
};
