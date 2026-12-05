/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#FBF7EE",
          50: "#FDFBF7",
          100: "#FBF7EE",
          200: "#F4ECE0",
          300: "#EBDDC9",
          400: "#DCC7AC",
        },
        plum: {
          DEFAULT: "#261C23",
          light: "#3D2F39",
          muted: "#6E5D67",
        },
        coral: {
          DEFAULT: "#FF6B5B",
          hover: "#E85A4A",
          light: "#FFF0EE",
          soft: "#FCD7D3",
        },
        mustard: {
          DEFAULT: "#E8B84B",
          light: "#FDF6E2",
          dark: "#C89B32",
        },
        sage: {
          DEFAULT: "#5E9372",
          light: "#EEF5F1",
          dark: "#457356",
        },
        paper: {
          surface: "#FDF9F0",
          low: "#F7F3EA",
          container: "#F1EEE5",
          blush: "#FDECE8",
          border: "#E8DEC8",
        },
        editorialError: {
          DEFAULT: "#BA1A1A",
          container: "#FFDAD6",
          onContainer: "#93000A",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "warm-sm": "0 2px 8px -2px rgba(38, 28, 35, 0.06)",
        "warm-md":
          "0 8px 24px -4px rgba(38, 28, 35, 0.08), 0 2px 6px -1px rgba(38, 28, 35, 0.04)",
        "warm-lg":
          "0 20px 40px -10px rgba(38, 28, 35, 0.12), 0 4px 12px -2px rgba(38, 28, 35, 0.06)",
        "coral-glow": "0 8px 20px -4px rgba(255, 107, 91, 0.35)",
      },
    },
  },
  plugins: [],
};
