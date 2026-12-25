export const API_ENDPOINTS = {
  auth: {
    LOGIN: "/auth/login",
    ME: "/auth/me",
    REFRESH_TOKEN: "/api/v1/auth/refresh-token",
    LOGOUT: "/api/v1/auth/logout",
  },
  admins: {
    PRIVILEGES: "/admins/privileges",
    BASE: "/admins",
    BY_ID: (id: string) => `/admins/${id}`,
    PRIVILEGES_BY_ID: (id: string) => `/admins/${id}/privileges`,
    STATUS: (id: string) => `/admins/${id}/status`,
  },
  locations: {
    BASE: "/locations",
    BY_ID: (id: string) => `/locations/${id}`,
    TOGGLE: (id: string) => `/locations/${id}/status`,
  },
  brands: {
    BASE: "/brands",
    BY_ID: (id: string) => `/brands/${id}`,
  },
  chemicals: {
    BASE: "/chemicals",
    BY_ID: (id: string) => `/chemicals/${id}`,
  },
  items: {
    BASE: "/items",
    BY_ID: (id: string) => `/items/${id}`,
    TOGGLE: (id: string) => `/items/${id}/status`,
    MOVEMENTS: (id: string) => `/stock-movements?itemId=${id}`,
  },
  stock: {
    BASE: "/stock",
    MOVEMENTS: "/stock-movements",
  },
  suppliers: {
    BASE: "/suppliers",
    BY_ID: (id: string) => `/suppliers/${id}`,
    TOGGLE: (id: string) => `/suppliers/${id}/status`,
  },
  customers: {
    BASE: "/customers",
    BY_ID: (id: string) => `/customers/${id}`,
    TOGGLE: (id: string) => `/customers/${id}/status`,
  },
  purchases: {
    BASE: "/purchases",
    BY_ID: (id: string) => `/purchases/${id}`,
    CANCEL: (id: string) => `/purchases/${id}/cancel`,
  },
  sales: {
    BASE: "/sales",
    BY_ID: (id: string) => `/sales/${id}`,
    CANCEL: (id: string) => `/sales/${id}/cancel`,
  },
  transfers: {
    BASE: "/transfers",
    BY_ID: (id: string) => `/transfers/${id}`,
    CANCEL: (id: string) => `/transfers/${id}/cancel`,
  },
  conversions: {
    BASE: "/conversions",
    PREVIEW: "/conversions/preview",
    BY_ID: (id: string) => `/conversions/${id}`,
    CANCEL: (id: string) => `/conversions/${id}/cancel`,
  },
  productions: {
    BASE: "/productions",
    PREVIEW: "/productions/preview",
    BY_ID: (id: string) => `/productions/${id}`,
    CANCEL: (id: string) => `/productions/${id}/cancel`,
  },
  dashboard: {
    SUMMARY: "/dashboard/summary",
  },
} as const;
