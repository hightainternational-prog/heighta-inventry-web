// =============================================
// Theme Constants (Heighta International)
// =============================================

export const COLORS = {
  primary: "var(--brand-primary)",
  primaryDark: "var(--brand-primary-dark)",
  accent: "var(--brand-accent)",
  slate100: "#F6F8FB",
  slate400: "#64748B",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1E293B",
  slate900: "#1A2233",
  slate950: "#0F172A",
  error: "#C62828",
  line: "#E3E8F0",
} as const;

export const AUTH_TYPOGRAPHY = {
  title: "text-[#1A2233] dark:text-slate-100 text-center font-sans text-2xl font-bold leading-[38px]",
  subtitle: "text-[#64748B] dark:text-slate-400 text-center font-sans text-xs font-normal leading-4",
  label: "text-sm font-medium leading-5 text-[#1A2233] dark:text-slate-200",
  required: "text-[#C62828]",
  helperText: "text-sm font-normal text-[#475569] dark:text-slate-400 leading-5",
  timerText: "text-[#1A2233] dark:text-slate-200 font-sans text-xs font-medium leading-4",
  timerLabel: "text-[#475569] dark:text-slate-400 font-sans text-xs font-normal leading-4",
  description: "text-[#64748B] dark:text-slate-400 font-sans text-xs font-normal leading-4",
} as const;

export const AUTH_INPUT = {
  base: "h-10 text-sm rounded-md border-[#E3E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 focus-visible:ring-[var(--brand-primary)]",
  placeholder: "placeholder:text-[#94A3B8]",
  error: "border-[#C62828] focus-visible:ring-[#C62828]",
  otpSlot: "w-12 h-12 rounded-lg border border-[#E3E8F0] dark:border-slate-600 ring-[var(--brand-primary)] ring-offset-2 text-lg",
} as const;

export const BUTTON_STYLES = {
  primary: {
    full: "w-full h-10 text-sm font-semibold rounded-md transition-colors duration-200 bg-[var(--brand-primary)] text-white hover:bg-[var(--brand-primary-dark)] shadow-sm disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500",
    md: "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[var(--brand-primary)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[var(--brand-primary-dark)] focus:bg-[var(--brand-primary-dark)] disabled:bg-slate-200 disabled:text-slate-400 disabled:pointer-events-none",
    responsive: "flex items-center gap-2 rounded-md bg-[var(--brand-primary)] px-3 py-2 sm:px-4 font-sans text-sm font-semibold leading-5 text-white shadow-sm transition-colors hover:bg-[var(--brand-primary-dark)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:ring-offset-2",
  },
  outline: {
    md: "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#E3E8F0] dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-sm font-medium text-[#1A2233] dark:text-slate-200 shadow-sm transition-colors hover:bg-[#F6F8FB] dark:hover:bg-slate-800 disabled:opacity-50",
  },
  secondary: {
    disabled: "bg-slate-100 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-500",
    md: "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#F1F5F9] dark:bg-slate-800 px-4 py-2 text-sm font-medium text-[#1A2233] dark:text-slate-200 shadow-sm transition-colors hover:bg-[#E2E8F0] dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed",
  },
  active: {
    md: "inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[var(--brand-primary)] bg-[var(--brand-primary-light)] px-4 py-2 text-[var(--brand-primary)] shadow-sm transition-colors hover:bg-[var(--brand-primary-medium)]",
  },
  destructive: {
    md: "inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#C62828] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#B71C1C] focus:bg-[#B71C1C] disabled:opacity-50 disabled:cursor-not-allowed",
  },
  ghost: {
    sm: "inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-transparent px-3 text-sm font-semibold text-[var(--brand-primary)] shadow-none transition-colors hover:bg-[var(--brand-primary-light)]",
  },
} as const;

export const AUTH_DECORATIVE = {
  dividerLine: "h-[1px] w-[72px] bg-[#E3E8F0] dark:bg-slate-700",
} as const;

export const SIDEBAR_NAV = {
  base: "relative flex w-full items-center gap-2.5 px-3 py-2 h-9 rounded-md transition-colors",
  active: "bg-white/15 text-white font-semibold before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:rounded-r-full before:bg-[var(--brand-accent)]",
  default: "bg-transparent text-slate-200/90 hover:bg-white/10 hover:text-white",
  disabled: "bg-white/5 text-slate-400/50 cursor-not-allowed",
  text: "line-clamp-1 overflow-hidden text-ellipsis text-left text-sm font-medium leading-5",
  icon: "h-4 w-4 shrink-0",
  badge: {
    active: "ml-auto text-xs font-semibold rounded-md px-2 py-0.5 bg-[var(--brand-accent)] text-[#0D3C75]",
    default: "ml-auto text-xs font-semibold rounded-md px-2 py-0.5 bg-white/15 text-white",
  },
} as const;

export const TAB_STYLES = {
  container: "inline-flex h-auto items-center justify-center gap-1 rounded-md bg-[#EBF0F7] dark:bg-slate-800 p-1",
  triggerBase: "flex h-8 items-center justify-center gap-1.5 rounded-[4px] px-3 py-1 text-xs font-medium leading-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]",
  active: "bg-white dark:bg-slate-900 text-[#1565C0] dark:text-slate-100 shadow-sm font-semibold",
  inactive: "text-[#475569] dark:text-slate-400 hover:text-[#1A2233] dark:hover:text-slate-200",
  icon: "h-4 w-4 shrink-0",
} as const;
