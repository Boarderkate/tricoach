/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        swimming: {
          DEFAULT: "#0EA5E9",
          light: "#E0F2FE",
          dark: "#0369A1",
        },
        cycling: {
          DEFAULT: "#22C55E",
          light: "#DCFCE7",
          dark: "#15803D",
        },
        running: {
          DEFAULT: "#F97316",
          light: "#FFF7ED",
          dark: "#C2410C",
        },
        zone: {
          1: "#94A3B8",
          2: "#3B82F6",
          3: "#22C55E",
          4: "#EAB308",
          5: "#F97316",
          6: "#EF4444",
          7: "#7C3AED",
        },
      },
      fontFamily: {
        heading: ["PlusJakartaSans-Bold"],
        body: ["PlusJakartaSans-Regular"],
        mono: ["JetBrainsMono-Regular"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "16px",
        xl: "20px",
      },
    },
  },
  plugins: [],
};
