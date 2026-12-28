/** @type {import('tailwindcss').Config} */

// HUBER brand palette — the only two brand colours, taken from the approved
// logo artwork. Do not substitute other values.
const lime = {
  50: "#F7FFE3",
  100: "#EDFCC4",
  200: "#DFF89A",
  300: "#D2F86B",
  400: "#CBFD3D", // HUBER lime
  500: "#A8D91F",
  600: "#84B00F",
  700: "#5F7F08",
};

const forest = {
  50: "#F1F7F3",
  100: "#DEEDE5",
  200: "#BFDACC",
  300: "#93BEAB",
  400: "#5D977F",
  500: "#35705A",
  600: "#0A342A", // HUBER forest
  700: "#082B23",
  800: "#06211B",
  900: "#041713",
};

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        lime,
        forest,
        // `brand` is the working scale the app uses: lime washes for tinted
        // surfaces, forest for text and solid fills.
        brand: {
          50: lime[50],
          100: lime[100],
          200: lime[200],
          300: lime[300],
          400: lime[400],
          500: lime[500],
          600: forest[600],
          700: forest[700],
          800: forest[800],
          900: forest[900],
        },
        ink: {
          DEFAULT: "#0A1F19",
          900: "#0A1F19",
          800: "#102A23",
          700: "#18352C",
          600: "#2A4139",
          500: "#465B52",
          400: "#667A71",
          300: "#8FA29A",
          200: "#C2D2C9",
        },
        accent: {
          50: "#FFF8E7",
          100: "#FDEDC7",
          300: "#F9D68A",
          400: "#F5B93F",
          500: "#F0A11E",
          600: "#C77F0B",
        },
        canvas: "#F4F7F4",
        line: "#E2E9E4",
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
        card: "0 1px 2px rgba(10, 31, 25, 0.04), 0 8px 24px -16px rgba(10, 31, 25, 0.18)",
        lift: "0 24px 60px -32px rgba(10, 31, 25, 0.35)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
