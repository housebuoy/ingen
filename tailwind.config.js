/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: {
          light: "#f6f6f8", // Crisp white from your design
          dark: "#101622",  // Deep slate for dark mode
          primary: "#135BEC", // Vibrant blue for primary actions
          secondary: "#94A3B8", // Soft gray for secondary text
        },
      },
    },
  },
  plugins: [],
}

