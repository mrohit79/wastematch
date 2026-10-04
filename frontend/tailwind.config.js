/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: "#22261F",
        offwhite: "#FAF8F3",
        cream: "#F3EFE6",
        forest: {
          50: "#F1F6F0",
          100: "#DCEAD8",
          300: "#8FB786",
          500: "#4F7A45",
          600: "#3E6236",
          700: "#324E2C",
          900: "#1F3019"
        }
      },
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        display: ["DM Serif Display", "Georgia", "serif"]
      }
    },
  },
  plugins: [],
}
