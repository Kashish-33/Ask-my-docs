/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9FC",
        sidebar: "#F3EFF9",
        primary: "#8064A9",
        accent: "#F5E7F0",
        ink: "#302A38",
        muted: "#81798A",
        line: "#EAE5EF",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(48, 42, 56, 0.06)",
      },
    },
  },
  plugins: [],
};
