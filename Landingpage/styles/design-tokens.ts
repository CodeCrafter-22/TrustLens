// ============================================================
// TrustScore Design System — styles/design-tokens.ts
// SINGLE SOURCE OF TRUTH — import from here everywhere
// ============================================================

export const colors = {
  brand: {
    // Dark theme primary colors
    dark: "#0a0a0f",
    "dark-2": "#121218",
    "dark-3": "#1a1a24",
    silver: "#c0c0c0",
    "silver-light": "#e8e8e8",
    "silver-dark": "#909090",
    accent: "#6366f1", // Keep indigo as accent
  },
  // Silver palette
  silver: {
    50: "#fafafa",
    100: "#f5f5f5",
    200: "#e8e8e8",
    300: "#d4d4d4",
    400: "#c0c0c0",
    500: "#a8a8a8",
    600: "#909090",
    700: "#787878",
    800: "#606060",
    900: "#484848",
  },
  // Dark neutral palette
  neutral: {
    white: "#ffffff",
    50: "#1a1a24",
    100: "#252530",
    200: "#2f2f3c",
    300: "#3a3a48",
    400: "#4a4a5a",
    500: "#6a6a7a",
    600: "#8a8a9a",
    700: "#aaaaaa",
    800: "#cacaca",
    900: "#eaeaea",
  },
  trust: {
    excellent: "#10b981",
    good: "#3b82f6",
    moderate: "#f59e0b",
    poor: "#ef4444",
  },
  success: { light: "#d1fae5", DEFAULT: "#10b981", dark: "#065f46" },
  warning: { light: "#fef3c7", DEFAULT: "#f59e0b", dark: "#78350f" },
  error: { light: "#fee2e2", DEFAULT: "#ef4444", dark: "#7f1d1d" },
  info: { light: "#dbeafe", DEFAULT: "#3b82f6", dark: "#1e3a8a" },
  gradients: {
    heroBg:
      "linear-gradient(135deg, #0a0a0f 0%, #1a1a24 30%, #2a2a3a 60%, #1a1a24 100%)",
    heroAnimated:
      "linear-gradient(-45deg, #0a0a0f, #1a1a24, #2a2a3a, #1a1a24)",
    heroSilver:
      "linear-gradient(135deg, #0a0a0f 0%, #252530 50%, #1a1a24 100%)",
    cardHover: "linear-gradient(135deg, #252530 0%, #2f2f3c 100%)",
    ctaButton: "linear-gradient(135deg, #c0c0c0 0%, #909090 100%)",
    badge: "linear-gradient(90deg, #c0c0c0 0%, #e8e8e8 100%)",
    metallic: "linear-gradient(135deg, rgba(192,192,192,0.1) 0%, rgba(232,232,232,0.2) 50%, rgba(192,192,192,0.1) 100%)",
  },
} as const;

export const typography = {
  fontFamily: {
    display: "'Plus Jakarta Sans', sans-serif",
    body: "'Inter', sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    "3xl": "1.875rem",
    "4xl": "2.25rem",
    "5xl": "3rem",
    "6xl": "3.75rem",
    "7xl": "4.5rem",
    "8xl": "6rem",
  },
  fontWeight: {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
  },
} as const;

export const shadows = {
  card: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
  cardHover:
    "0 20px 25px -5px rgb(99 102 241 / 0.15), 0 8px 10px -6px rgb(99 102 241 / 0.1)",
  hero: "0 25px 50px -12px rgb(99 102 241 / 0.35)",
  button: "0 4px 14px 0 rgb(99 102 241 / 0.39)",
  glass: "0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.2)",
  glassDark:
    "0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)",
} as const;

export const animation = {
  transition: { fast: "all 0.15s ease", medium: "all 0.25s ease", slow: "all 0.4s ease" },
  duration: { fast: "150ms", medium: "250ms", slow: "400ms" },
} as const;
