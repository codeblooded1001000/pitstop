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
        bg: "var(--bg)",
        "bg-surface": "var(--bg-surface)",
        "bg-sheet": "var(--bg-sheet)",
        text: "var(--text)",
        "text-sec": "var(--text-sec)",
        "text-hint": "var(--text-hint)",
        divider: "var(--divider)",
        blue: "var(--blue)",
        "blue-light": "var(--blue-light)",
        green: "var(--green)",
        orange: "var(--orange)",
        red: "var(--red)",
        pink: "var(--pink)",
        chip: "var(--chip)",
        "chip-text": "var(--chip-text)",
        "input-bg": "var(--input-bg)",
        background: "var(--bg)",
        foreground: "var(--text)",
        primary: "var(--blue)",
        border: "var(--divider)",
        input: "var(--divider)",
        ring: "var(--blue)",
      },
      fontFamily: {
        sans: ["Roboto", "sans-serif"],
      },
      boxShadow: {
        sm: "0 1px 3px rgba(60,64,67,.15), 0 1px 2px rgba(60,64,67,.10)",
        md: "0 2px 6px rgba(60,64,67,.2), 0 1px 3px rgba(60,64,67,.15)",
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.625rem",
        sm: "0.5rem",
      },
    },
  },
  plugins: [],
};
export default config;
