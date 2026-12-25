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
    BASE: "/api/v1/locations",
    BY_ID: (id: string) => `/api/v1/locations/${id}`,
    TOGGLE: (id: string) => `/api/v1/locations/${id}/status`,
  },
  brands: {
    BASE: "/api/v1/brands",
    BY_ID: (id: string) => `/api/v1/brands/${id}`,
  },
  chemicals: {
    BASE: "/api/v1/chemicals",
    BY_ID: (id: string) => `/api/v1/chemicals/${id}`,
  },
  items: {
    BASE: "/api/v1/items",
    BY_ID: (id: string) => `/api/v1/items/${id}`,
    TOGGLE: (id: string) => `/api/v1/items/${id}/status`,
    MOVEMENTS: (id: string) => `/api/v1/items/${id}/movements`,
  },
  stock: {
    BASE: "/api/v1/stock",
    MOVEMENTS: "/api/v1/stock/movements",
  },
  suppliers: {
    BASE: "/api/v1/suppliers",
    BY_ID: (id: string) => `/api/v1/suppliers/${id}`,
    TOGGLE: (id: string) => `/api/v1/suppliers/${id}/status`,
  },
  customers: {
    BASE: "/api/v1/customers",
    BY_ID: (id: string) => `/api/v1/customers/${id}`,
    TOGGLE: (id: string) => `/api/v1/customers/${id}/status`,
  },
  purchases: {
    BASE: "/api/v1/purchases",
    BY_ID: (id: string) => `/api/v1/purchases/${id}`,
    CANCEL: (id: string) => `/api/v1/purchases/${id}/cancel`,
  },
  sales: {
    BASE: "/api/v1/sales",
    BY_ID: (id: string) => `/api/v1/sales/${id}`,
    CANCEL: (id: string) => `/api/v1/sales/${id}/cancel`,
  },
  transfers: {
    BASE: "/api/v1/transfers",
    BY_ID: (id: string) => `/api/v1/transfers/${id}`,
    CANCEL: (id: string) => `/api/v1/transfers/${id}/cancel`,
  },
  conversions: {
    BASE: "/api/v1/conversions",
    PREVIEW: "/api/v1/conversions/preview",
    BY_ID: (id: string) => `/api/v1/conversions/${id}`,
    CANCEL: (id: string) => `/api/v1/conversions/${id}/cancel`,
  },
  productions: {
    BASE: "/api/v1/productions",
    BY_ID: (id: string) => `/api/v1/productions/${id}`,
    CANCEL: (id: string) => `/api/v1/productions/${id}/cancel`,
  },
} as const;
