import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cairn design tokens — all reference CSS variables defined in globals.css
        paper:   "var(--bg)",
        surface: "var(--surface)",
        lift:    "var(--surface-raised)",
        gold:    "var(--accent)",
        tint:    "var(--accent-light)",
        ink:     "var(--text)",
        dim:     "var(--muted)",
        wire:    "var(--border)",
        "err-bg":  "var(--danger-bg)",
        "err-tx":  "var(--danger-text)",
        "err-bd":  "var(--danger-border)",
      },
      fontFamily: {
        sans:    ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
