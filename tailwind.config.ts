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
        cocoa: "#24140F",
        cream: "#FFF5E8",
        gold: "#B87945",
        beige: "#F0E4D6",
        ink: "#3D2A24",
        burgundy: "#8B2635",
        panel: "#2E1A14",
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
      transitionDuration: {
        premium: "250ms",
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
