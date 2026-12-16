import { COMPANY_INFO } from "./company";

// =============================================
// Template Configuration
// =============================================

export const templateConfig = {
  // ── App Info ──────────────────────────────────────────
  appName: process.env.NEXT_PUBLIC_APP_NAME || COMPANY_INFO.shortName,
  appDescription: `${COMPANY_INFO.name} — ${COMPANY_INFO.tagline}`,
  appVersion: "Inventory System",

  // ── Logo Paths (relative to /public) ─────────────────
  logos: {
    desktop: COMPANY_INFO.logoPath,
    mobile: COMPANY_INFO.logoPath,
    auth: COMPANY_INFO.logoPath,
    tabIcon: COMPANY_INFO.logoPath,
  },

  // ── Auth Page ────────────────────────────────────────
  auth: {
    gradient: "linear-gradient(160deg, #0D3C75 0%, #10498E 60%, #1565C0 100%)",
    tagline: COMPANY_INFO.tagline,
    attribution: `${COMPANY_INFO.name} • PV No: ${COMPANY_INFO.pvNo}`,
  },

  // ── Session & Storage ────────────────────────────────
  sessionCookieName: "heighta-inventory-session",
  storageKeyPrefix: "heighta-inventory",
} as const;
