/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Konya-inspired palette: tile blue + terracotta clay accent.
        konya: {
          blue: "#1B4B66",
          teal: "#2E7D6B",
          clay: "#C1653B",
          sand: "#F2E9DC",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};
