import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1A2A44",
        accent: "#006D77",
        background: "#F8F4F0",
        text: "#111827",
        success: "#1E4D3A",
        warning: "#9C6644",
        mismatch: "#9F2A2A",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["Geist Mono", "monospace"],
      },
      borderRadius: {
        DEFAULT: "10px",
      },
      spacing: {
        "1": "16px",
        "2": "24px",
        "3": "32px",
      },
    },
  },
  plugins: [],
}
export default config
