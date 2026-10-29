import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cocoa: "#2B1712",
        cream: "#F7F0E5",
        gold: "#C8A66A",
        beige: "#E7D7C5",
        ink: "#241713",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        brand: "0.22em",
      },
      maxWidth: {
        content: "72rem",
      },
      keyframes: {
        "pack-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "pack-float": "pack-float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
