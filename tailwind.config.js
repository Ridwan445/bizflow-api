/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B1A14",
          900: "#0B1A14",
          800: "#12251D",
          700: "#1B2C24",
          600: "#2C3E35",
          500: "#4A5A52",
          400: "#6B7A72",
          300: "#93A29A",
          200: "#C3CEC8",
        },
        brand: {
          50: "#ECFAF3",
          100: "#D3F3E2",
          200: "#A7E7C6",
          300: "#6FD6A4",
          400: "#34C084",
          500: "#12B76A",
          600: "#0B8455",
          700: "#096B46",
          800: "#075437",
          900: "#053D28",
        },
        accent: {
          50: "#FFF8E7",
          100: "#FDEDC7",
          300: "#F9D68A",
          400: "#F5B93F",
          500: "#F0A11E",
          600: "#C77F0B",
        },
        canvas: "#F5F7F5",
        line: "#E3E8E4",
        danger: {
          DEFAULT: "#D92D20",
          50: "#FEF3F2",
          100: "#FEE4E2",
          600: "#D92D20",
          700: "#B42318",
        },
        info: {
          50: "#EFF6FF",
          500: "#2E90FA",
          600: "#175CD3",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11, 26, 20, 0.04), 0 8px 24px -16px rgba(11, 26, 20, 0.18)",
        lift: "0 24px 60px -32px rgba(11, 26, 20, 0.35)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
