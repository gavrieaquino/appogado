import localFont from "next/font/local";

// Self-hosted, Latin subset, variable weight. One family for display and text: Epilogue (Hallmark Ink theme, D39).
export const epilogue = localFont({
  src: "../node_modules/@fontsource-variable/epilogue/files/epilogue-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--f-epilogue",
  fallback: ["system-ui", "sans-serif"],
});
