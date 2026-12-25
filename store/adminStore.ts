import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  ADMIN_PRIVILEGES,
  type Admin,
  type CreateAdminBody,
  type SetPrivilegesBody,
  type UpdateAdminBody,
} from "@/types/dto/admin.dto";

const SEED_ADMINS: Admin[] = [
  {
    id: "adm-super-1",
    username: "admin",
    isActive: true,
    isSuperAdmin: true,
    allPrivileges: true,
    privileges: [...ADMIN_PRIVILEGES],
    createdAt: "2026-01-01T08:00:00.000Z",
    updatedAt: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "adm-store-2",
    username: "storekeeper",
    isActive: true,
    isSuperAdmin: false,
    allPrivileges: false,
    privileges: [
      "dashboard",
      "items",
      "stock",
      "stock_movements",
      "purchases",
      "sales",
      "transfers",
    ],
    createdAt: "2026-01-10T09:30:00.000Z",
    updatedAt: "2026-01-10T09:30:00.000Z",
  },
  {
    id: "adm-prod-3",
    username: "production_lead",
    isActive: true,
    isSuperAdmin: false,
    allPrivileges: false,
    privileges: ["dashboard", "stock", "conversions", "productions"],
    createdAt: "2026-01-15T10:15:00.000Z",
    updatedAt: "2026-01-15T10:15:00.000Z",
  },
];

interface AdminStoreState {
  admins: Admin[];
  createAdmin: (body: CreateAdminBody) => Admin;
  updateAdmin: (id: string, body: UpdateAdminBody) => Admin;
  setPrivileges: (id: string, body: SetPrivilegesBody) => Admin;
  setStatus: (id: string, isActive: boolean, currentUserId?: string) => Admin;
}

export const useAdminStore = create<AdminStoreState>()(
  persist(
    (set, get) => ({
      admins: SEED_ADMINS,

      createAdmin: (body) => {
        const username = body.username.trim();

        if (
          get().admins.some(
            (a) => a.username.toLowerCase() === username.toLowerCase()
          )
        ) {
          throw new Error(`Username "${username}" is already taken.`);
        }

        const now = new Date().toISOString();

        const created: Admin = {
          id: `adm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          username,
          isActive: true,
          isSuperAdmin: false,
          allPrivileges: Boolean(body.allPrivileges),
          privileges: body.allPrivileges ? [...ADMIN_PRIVILEGES] : [...body.privileges],
          createdAt: now,
          updatedAt: now,
        };

        set((s) => ({ admins: [created, ...s.admins] }));

        return created;
      },

      updateAdmin: (id, body) => {
        const existing = get().admins.find((a) => a.id === id);

        if (!existing) throw new Error("Admin account not found.");

        if (
          existing.isSuperAdmin &&
          (body.allPrivileges !== undefined || body.privileges !== undefined)
        ) {
          throw new Error("Super admin privileges cannot be modified.");
        }

        if (body.username !== undefined) {
          const nextUsername = body.username.trim();

          if (
            get().admins.some(
              (a) =>
                a.id !== id &&
                a.username.toLowerCase() === nextUsername.toLowerCase()
            )
          ) {
            throw new Error(`Username "${nextUsername}" is already taken.`);
          }
        }

        const now = new Date().toISOString();

        const updated: Admin = {
          ...existing,
          username: body.username !== undefined ? body.username.trim() : existing.username,
          allPrivileges:
            body.allPrivileges !== undefined
              ? body.allPrivileges
              : existing.allPrivileges,
          privileges:
            body.allPrivileges === true
              ? [...ADMIN_PRIVILEGES]
              : body.privileges !== undefined
                ? [...body.privileges]
                : existing.privileges,
          updatedAt: now,
        };

        set((s) => ({
          admins: s.admins.map((a) => (a.id === id ? updated : a)),
        }));

        return updated;
      },

      setPrivileges: (id, body) => {
        const existing = get().admins.find((a) => a.id === id);

        if (!existing) throw new Error("Admin account not found.");

        if (existing.isSuperAdmin) {
          throw new Error("Super admin privileges cannot be modified.");
        }

        const updated: Admin = {
          ...existing,
          allPrivileges: Boolean(body.allPrivileges),
          privileges: body.allPrivileges ? [...ADMIN_PRIVILEGES] : [...body.privileges],
          updatedAt: new Date().toISOString(),
        };

        set((s) => ({
          admins: s.admins.map((a) => (a.id === id ? updated : a)),
        }));

        return updated;
      },

      setStatus: (id, isActive, currentUserId) => {
        const existing = get().admins.find((a) => a.id === id);

        if (!existing) throw new Error("Admin account not found.");

        if (existing.isSuperAdmin) {
          throw new Error("Super admin account cannot be deactivated.");
        }

        if (currentUserId && id === currentUserId && !isActive) {
          throw new Error("You cannot deactivate your own account.");
        }

        const updated: Admin = {
          ...existing,
          isActive,
          updatedAt: new Date().toISOString(),
        };

        set((s) => ({
          admins: s.admins.map((a) => (a.id === id ? updated : a)),
        }));

        return updated;
      },
    }),
    {
      name: "heighta-admins-demo-store",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
