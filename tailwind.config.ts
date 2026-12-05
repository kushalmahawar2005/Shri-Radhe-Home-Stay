import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  // Phones fire hover on tap and then leave it stuck; hover styles only apply where a real pointer can hover.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: { "2xl": "1200px" },
    },
    extend: {
      colors: {
        // ——— Brand palette (Nathdwara Pichwai heritage) ———
        cream: {
          DEFAULT: "#F7F1E1",
          light: "#FBF6EA",
          alt: "#EFE6D0", // alternate section background
        },
        emerald: {
          DEFAULT: "#1E4A3C", // primary — bands, buttons, footer
          dark: "#163528",
          light: "#2A5F4D",
        },
        gold: {
          DEFAULT: "#C7A24A", // borders, dividers, icons
          dark: "#7E5F17", // text-safe gold: 4.5:1+ on every cream
          light: "#E0C77E",
        },
        ink: "#33291E", // body text
        // Room-page text and line scale, drawn from the homepage palette.
        ui: {
          DEFAULT: "#33291E", // primary text (ink)
          muted: "#625544", // secondary text, 4.5:1+ on cream
          line: "#E2D5B5", // borders on inputs and cards
          hair: "#EADFC6", // section dividers
          soft: "#EFE6D0", // quiet fills (cream-alt)
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-mukta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(51, 41, 30, 0.18)",
        nav: "0 6px 24px -10px rgba(51, 41, 30, 0.20)",
        soft: "0 4px 18px -8px rgba(51, 41, 30, 0.15)",
        float: "0 8px 24px -8px rgba(51, 41, 30, 0.18)",
        ring: "0 0 0 1px rgba(199, 162, 74, 0.35), 0 2px 6px rgba(51, 41, 30, 0.08)",
      },
      borderRadius: {
        lg: "1rem",
        xl: "1.5rem",
        "2xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sway: {
          "0%,100%": { transform: "rotate(-4deg)" },
          "50%": { transform: "rotate(4deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out both",
        sway: "sway 4s ease-in-out infinite",
      },
      backgroundImage: {
        "cream-gradient":
          "linear-gradient(180deg, #FBF6EA 0%, #F7F1E1 100%)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
