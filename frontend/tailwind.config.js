/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "rgb(98, 114, 84)",
          dark: "rgb(78, 94, 64)",
        },
        secondary: {
          DEFAULT: "rgb(118, 136, 91)",
          dark: "rgb(98, 116, 71)",
        },
        "gray-light": "rgb(221, 221, 221)",
        "gray-lighter": "rgb(238, 238, 238)",
      },
    },
  },
  plugins: [],
}
