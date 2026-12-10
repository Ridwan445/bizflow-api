import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef1ff",
          100: "#e0e5ff",
          200: "#c6ceff",
          300: "#a3aeff",
          400: "#7d89fd",
          500: "#5d68fa",
          600: "#4660fe",
          700: "#3846d9",
          800: "#2f3bb0",
          900: "#2b378b",
          950: "#1a1f52",
        },
        accent: {
          50: "#eefcfb",
          100: "#d3f7f5",
          200: "#abeeeb",
          300: "#71dfdb",
          400: "#38c9c6",
          500: "#0ca8a7",
          600: "#078a8b",
          700: "#0a6d6f",
          800: "#0c5759",
          900: "#0e494a",
          950: "#032b2d",
        },
        ink: {
          50: "#f6f7f9",
          100: "#eceef2",
          200: "#d5d9e2",
          300: "#b0b8c7",
          400: "#8492a7",
          500: "#66758c",
          600: "#515e73",
          700: "#424c5d",
          800: "#39414f",
          900: "#1c2333",
          950: "#0e1424",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.12)",
        pop: "0 12px 40px -12px rgba(15, 23, 42, 0.28)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          from: { opacity: "0", transform: "translateX(24px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "fade-in-fast": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 200ms ease-out",
        "slide-in": "slide-in-up 220ms ease-out",
      },
    },
  },
  plugins: [animate],
};
