import { z } from "zod";

export const ADMIN_PRIVILEGES = [
  "dashboard",
  "locations",
  "brands",
  "chemicals",
  "items",
  "suppliers",
  "customers",
  "stock",
  "stock_movements",
  "purchases",
  "sales",
  "transfers",
  "conversions",
  "productions",
  "admins",
] as const;

export type AdminPrivilege = (typeof ADMIN_PRIVILEGES)[number];

export const PRIVILEGE_LABELS: Record<AdminPrivilege, string> = {
  dashboard: "Dashboard",
  locations: "Locations",
  brands: "Brands",
  chemicals: "Chemicals",
  items: "Items",
  suppliers: "Suppliers",
  customers: "Customers",
  stock: "Stock",
  stock_movements: "Stock Movements",
  purchases: "Purchases",
  sales: "Sales",
  transfers: "Transfers",
  conversions: "Conversions",
  productions: "Production (BOM)",
  admins: "Admins & Privileges",
};

export interface Admin {
  id: string;
  username: string;
  isActive: boolean;
  isSuperAdmin: boolean;
  allPrivileges: boolean;
  privileges: AdminPrivilege[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminBody {
  username: string;
  password: string;
  allPrivileges: boolean;
  privileges: AdminPrivilege[];
}

export interface UpdateAdminBody {
  username?: string;
  password?: string;
  allPrivileges?: boolean;
  privileges?: AdminPrivilege[];
}

export interface SetPrivilegesBody {
  allPrivileges: boolean;
  privileges: AdminPrivilege[];
}

export interface UpdateAdminStatusBody {
  isActive: boolean;
}

export const createAdminSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(50, "Username must be at most 50 characters"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .max(100, "Password is too long"),
    allPrivileges: z.boolean(),
    privileges: z.array(z.enum(ADMIN_PRIVILEGES)),
  })
  .refine(
    (data) => data.allPrivileges || data.privileges.length > 0,
    {
      message: "Select at least one section or enable All sections",
      path: ["privileges"],
    }
  );

export const updateAdminSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(50, "Username must be at most 50 characters"),
    password: z
      .string()
      .refine(
        (val) => val === "" || val.length >= 6,
        "Password must be at least 6 characters"
      ),
    allPrivileges: z.boolean(),
    privileges: z.array(z.enum(ADMIN_PRIVILEGES)),
  })
  .refine(
    (data) => data.allPrivileges || data.privileges.length > 0,
    {
      message: "Select at least one section or enable All sections",
      path: ["privileges"],
    }
  );

export const setPrivilegesSchema = z
  .object({
    allPrivileges: z.boolean(),
    privileges: z.array(z.enum(ADMIN_PRIVILEGES)),
  })
  .refine(
    (data) => data.allPrivileges || data.privileges.length > 0,
    {
      message: "Select at least one section or enable All sections",
      path: ["privileges"],
    }
  );

export type CreateAdminFormValues = z.infer<typeof createAdminSchema>;
export type UpdateAdminFormValues = z.infer<typeof updateAdminSchema>;
export type SetPrivilegesFormValues = z.infer<typeof setPrivilegesSchema>;
