/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FBF7F2",
        sand: "#F4ECE3",
        mist: "#E7DCD0",
        ink: "#1D2A28",
        pine: "#31443F",
        muted: "#76807B",
        peach: "#F2B48C",
        clay: { DEFAULT: "#B8613D", dark: "#9A4E2F" },
        sage: "#6E8F7B",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(29,42,40,.05), 0 16px 34px -18px rgba(29,42,40,.22)",
        lift: "0 30px 60px -25px rgba(29,42,40,.4)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
      animation: { "fade-in": "fade-in .4s ease-out both", kenburns: "kenburns 9s ease-out both", float: "float 6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
