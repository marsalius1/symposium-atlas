/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Inter'", "system-ui", "-apple-system", "sans-serif"],
        serif: ["'Newsreader'", "Georgia", "serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        symposium: {
          obsidian: "#0C0B1A",
          indigo: "#16142D",
          deep: "#12263F",
          amber: "#E9A16B",
          teal: "#44CFCB",
          violet: "#A78BFA",
          coral: "#F97B5C",
          emerald: "#34D399",
        },
      },
      boxShadow: {
        glowAmber: "0 0 40px rgba(233, 161, 107, 0.22)",
        glowTeal: "0 0 40px rgba(68, 207, 203, 0.22)",
        glowViolet: "0 0 40px rgba(167, 139, 250, 0.22)",
      },
    },
  },
  plugins: [],
};
