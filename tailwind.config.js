import animate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* The BizFlow mark is black and teal (#0ca8a7) — the interface follows it. */
        brand: {
          50: "#eefaf9",
          100: "#d5f2f0",
          200: "#ace7e4",
          300: "#75d7d4",
          400: "#3bc1bf",
          500: "#0ca8a7",
          600: "#078a8b",
          700: "#0a6d6f",
          800: "#0c5759",
          900: "#0e494a",
          950: "#032b2d",
        },
        accent: {
          50: "#eefaf9",
          100: "#d5f2f0",
          200: "#ace7e4",
          300: "#75d7d4",
          400: "#3bc1bf",
          500: "#0ca8a7",
          600: "#078a8b",
          700: "#0a6d6f",
          800: "#0c5759",
          900: "#0e494a",
          950: "#032b2d",
        },
        /* Warm, near-neutral greys — quieter than blue-grey. */
        ink: {
          50: "#f8f8f6",
          100: "#f1f1ee",
          200: "#e4e4df",
          300: "#d1d1ca",
          400: "#a5a59d",
          500: "#7d7d74",
          600: "#5f5f57",
          700: "#474741",
          800: "#2f2f2b",
          900: "#1d1d1a",
          950: "#111110",
        },
        canvas: "#f7f7f5",
        line: "#e4e4df",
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
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      fontSize: {
        "2xs": ["11px", { lineHeight: "15px", letterSpacing: "0.01em" }],
        xs: ["12px", { lineHeight: "17px" }],
        sm: ["13px", { lineHeight: "19px" }],
        base: ["14px", { lineHeight: "21px" }],
        md: ["15px", { lineHeight: "22px" }],
        lg: ["16px", { lineHeight: "24px" }],
        xl: ["18px", { lineHeight: "26px" }],
        "2xl": ["22px", { lineHeight: "30px", letterSpacing: "-0.012em" }],
        "3xl": ["26px", { lineHeight: "34px", letterSpacing: "-0.014em" }],
        "4xl": ["32px", { lineHeight: "40px", letterSpacing: "-0.018em" }],
      },
      borderRadius: {
        none: "0",
        sm: "4px",
        DEFAULT: "6px",
        md: "6px",
        lg: "8px",
        xl: "8px",
        "2xl": "12px",
        "3xl": "16px",
        full: "9999px",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(17, 17, 16, 0.04)",
        raised: "0 1px 2px rgba(17,17,16,0.05), 0 1px 3px rgba(17,17,16,0.06)",
        pop: "0 16px 40px -16px rgba(17, 17, 16, 0.22), 0 2px 6px -2px rgba(17, 17, 16, 0.06)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in-fast": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 160ms ease-out",
        "fade-in-fast": "fade-in-fast 120ms ease-out",
      },
    },
  },
  plugins: [animate],
};
