// =============================================
// Brand Color Constants (Heighta International)
// =============================================
// Single source of truth matching globals.css CSS variables.

export const BRAND_COLORS = {
  /** Primary brand color (buttons, links, headings) */
  primary: "#1565C0",

  /** Dark primary (sidebar background, button hover) */
  primaryDark: "#0D3C75",

  /** Hover state for primary brand color */
  primaryHover: "#0D3C75",

  /** Very light tint of brand color (table header, hover highlights) */
  primaryLight: "#EBF3FC",

  /** Medium tint of brand color (active chips, subtle borders) */
  primaryMedium: "#D4E5F9",

  /** Accent lime-green (active menu indicator, highlights - never as text on white) */
  accent: "#A4C414",

  /** Page background */
  background: "#F6F8FB",

  /** Card / table / form surface */
  surface: "#FFFFFF",

  /** Primary body text */
  text: "#1A2233",

  /** Default border / divider */
  border: "#E3E8F0",

  /** Semantic status colors */
  success: "#2E7D32",
  warning: "#B26A00",
  danger: "#C62828",
} as const;
