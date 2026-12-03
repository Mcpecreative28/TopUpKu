import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      borderWidth: { DEFAULT: "1px" },
      boxShadow: { nb: "0 14px 40px rgba(0,0,0,.16)", nbs: "0 6px 20px rgba(0,0,0,.14)" },
      colors: {
        bg: "var(--bg)", surface: "var(--surface)", surface2: "var(--surface-2)",
        text: "var(--text)", muted: "var(--muted)", line: "var(--border)",
        accent: "var(--accent)", onaccent: "var(--accent-contrast)",
        success: "var(--success)", warning: "var(--warning)", danger: "var(--danger)",
      },
      fontFamily: { display: ["var(--font-body)", "system-ui", "sans-serif"], body: ["var(--font-body)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
