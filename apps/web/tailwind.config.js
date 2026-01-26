/**** Tailwind Config ****/
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        burnt: {
          orange: "#CC5500",
        },
        metallic: {
          gray: "#2B2F3A",
        },
        brand: {
          primary: "#CC5500",
          surface: "#0B0C0F",
          accent: "#8A9AAE",
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(204,85,0,0.35)",
      },
    },
  },
  plugins: [],
};
