import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)", surface: "var(--surface)", surface2: "var(--surface-2)",
        text: "var(--text)", muted: "var(--muted)", line: "var(--border)",
        accent: "var(--accent)", onaccent: "var(--accent-contrast)", pink: "var(--pink)", cyan: "var(--cyan)",
        success: "var(--success)", warning: "var(--warning)", danger: "var(--danger)",
      },
      fontFamily: { display: ["var(--font-display)", "Impact", "sans-serif"], body: ["var(--font-body)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
