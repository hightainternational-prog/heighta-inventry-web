import type { AdminPrivilege } from "@/types/dto/admin.dto";

export const ROUTE_PRIVILEGE_MAP: { prefix: string; privilege: AdminPrivilege }[] = [
  { prefix: "/dashboard", privilege: "dashboard" },
  { prefix: "/items", privilege: "items" },
  { prefix: "/stock", privilege: "stock" },
  { prefix: "/purchases", privilege: "purchases" },
  { prefix: "/sales", privilege: "sales" },
  { prefix: "/transfers", privilege: "transfers" },
  { prefix: "/convert", privilege: "conversions" },
  { prefix: "/production", privilege: "productions" },
  { prefix: "/suppliers", privilege: "suppliers" },
  { prefix: "/customers", privilege: "customers" },
  { prefix: "/settings/locations", privilege: "locations" },
  { prefix: "/settings/brands", privilege: "brands" },
  { prefix: "/settings/chemicals", privilege: "chemicals" },
  { prefix: "/admins", privilege: "admins" },
];

export function getRequiredPrivilegeForPath(
  pathname: string
): AdminPrivilege | null {
  const match = ROUTE_PRIVILEGE_MAP.find(
    (entry) =>
      pathname === entry.prefix || pathname.startsWith(entry.prefix + "/")
  );

  return match ? match.privilege : null;
}

export function userCanAccess(
  user:
    | {
        allPrivileges?: boolean;
        privileges?: string[];
      }
    | null
    | undefined,
  section: AdminPrivilege
): boolean {
  if (!user) return false;
  if (user.allPrivileges) return true;

  return Array.isArray(user.privileges) &&
    (user.privileges.includes("all") || user.privileges.includes(section));
}
