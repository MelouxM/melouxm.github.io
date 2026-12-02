/** @type {import('tailwindcss').Config} */
const themes = require("daisyui/src/theming/themes");

module.exports = {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: { extend: {} },
  plugins: [require("@tailwindcss/typography"), require("daisyui")],
  daisyui: {
    // Two themes, toggled by the sun/moon button (see src/components/Toggles.astro).
    themes: [
      {
        light: {
          ...themes["[data-theme=autumn]"],
          "base-100": "#ffffff",
          "base-200": "#f4f1ee",
          "base-300": "#e4ddd6",
          "base-content": "#2b2624",
        },
      },
      {
        dark: {
          "color-scheme": "dark",
          primary: "#e8758c",
          "primary-content": "#1f0a10",
          secondary: "#ef8f8d",
          "secondary-content": "#1f0a0a",
          accent: "#D59B6A",
          "accent-content": "#1f140a",
          neutral: "#3a3330",
          "base-100": "#1c1a19",
          "base-200": "#252221",
          "base-300": "#36312e",
          "base-content": "#e7e1dc",
          info: "#42ADBB",
          success: "#499380",
          warning: "#E97F14",
          error: "#DF1A2F",
        },
      },
    ],
    darkTheme: "dark",
    logs: false,
  },
};
