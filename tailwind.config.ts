import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Merah dari logo Warung Wong Kito (lingkaran & tulisan) – warna aksen utama
        brand: {
          50: "#fef2f2",
          100: "#fde4e4",
          200: "#fbcdcd",
          300: "#f6a6a6",
          400: "#ee7070",
          500: "#e24545",
          600: "#d32f2f",
          700: "#b02424",
          800: "#912121",
          900: "#782121",
          950: "#410c0c",
        },
        // Biru dari logo (ikan tenggiri) – warna aksen kedua
        navy: {
          50: "#f0f6fc",
          100: "#dde9f7",
          200: "#c2d9f1",
          300: "#98c1e7",
          400: "#68a1da",
          500: "#4583cd",
          600: "#3069bb",
          700: "#1f5a96",
          800: "#1e4a7a",
          900: "#1d3f64",
          950: "#142842",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;