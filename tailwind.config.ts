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
        espresso: "#2B1712",
        cocoa: "#2B1712",
        cream: "#F7F0E5",
        gold: "#C4A574",
        beige: "#E7D7C5",
        ink: "#2B1712",
        panel: "#EDE4D8",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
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
          "50%": { transform: "translateY(-8px)" },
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