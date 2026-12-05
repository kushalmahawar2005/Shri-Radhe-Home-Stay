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
        // ——— Brand palette: "Haveli Maroon" ———
        // Taken from the villa itself: the deep maroon of its painted walls,
        // gold from the lamps and the carved trim, warm ivory from the jaali.
        // Token names are kept from the first palette (emerald/gold/cream) so
        // existing classes keep working: emerald = haveli maroon, gold =
        // lamp gold, cream = ivory whites.
        cream: {
          DEFAULT: "#FBF6EE", // soft ivory
          light: "#FFFCF7", // page background
          alt: "#F7EFE4", // alternate section background (jaali sand)
        },
        emerald: {
          DEFAULT: "#6E1F22", // haveli maroon — bands, buttons, footer (not text: text is ink)
          dark: "#4A1517",
          light: "#8A2B2E",
        },
        gold: {
          DEFAULT: "#D9A043", // lamp gold — borders, dividers, icons
          dark: "#9A6414", // text-safe gold: 4.5:1+ on every ivory here
          light: "#F0C978",
        },
        // Rupee amounts (room rates, the advance). In this palette it is the
        // same maroon as the buttons, so prices read as part of the brand.
        sindoor: {
          DEFAULT: "#6E1F22",
          dark: "#4A1517",
        },
        ink: "#1C1714", // all text, headings included (warm near-black); maroon is for buttons, bands and prices
        // Room-page text and line scale, drawn from the same palette.
        ui: {
          DEFAULT: "#1C1714", // primary text (ink)
          muted: "#6B5A50", // secondary text, 4.5:1+ on ivory
          line: "#EBDCC8", // borders on inputs and cards
          hair: "#F0E5D6", // section dividers
          soft: "#F7EFE4", // quiet fills (cream-alt)
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-figtree)", "var(--font-mukta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(43, 26, 22, 0.18)",
        nav: "0 6px 24px -10px rgba(43, 26, 22, 0.20)",
        soft: "0 4px 18px -8px rgba(43, 26, 22, 0.15)",
        float: "0 8px 24px -8px rgba(43, 26, 22, 0.18)",
        ring: "0 0 0 1px rgba(217, 160, 67, 0.35), 0 2px 6px rgba(43, 26, 22, 0.08)",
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
