"use client";

import { useRouter } from "next/navigation";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useSession } from "@/components/providers/SessionProvider";
import { API_ENDPOINTS } from "@/lib/api/api-endpoints";
import { updateSessionUserPrivileges } from "@/lib/authentication";
import api from "@/lib/axios";
import { queryKeys } from "@/lib/constants/queryKeys";
import { useAdminStore } from "@/store/adminStore";
import { useAuthStore } from "@/store/authStore";
import type { Page, PageQuery } from "@/types/common";
import {
  ADMIN_PRIVILEGES,
  type Admin,
  type AdminPrivilege,
  type CreateAdminBody,
  type SetPrivilegesBody,
  type UpdateAdminBody,
} from "@/types/dto/admin.dto";

const isApiConnected = Boolean(
  process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL
);

const unwrap = <T>(payload: any): T =>
  payload?.data !== undefined ? payload.data : payload;

export function useAdminPrivileges() {
  return useQuery<AdminPrivilege[]>({
    queryKey: queryKeys.adminPrivileges,
    queryFn: async () => {
      if (!isApiConnected) return [...ADMIN_PRIVILEGES];

      const res = await api.get(API_ENDPOINTS.admins.PRIVILEGES);
      const data = unwrap<AdminPrivilege[] | { privileges: AdminPrivilege[] }>(
        res.data
      );

      return Array.isArray(data) ? data : data.privileges || [...ADMIN_PRIVILEGES];
    },
    initialData: isApiConnected ? undefined : [...ADMIN_PRIVILEGES],
    staleTime: 5 * 60 * 1000,
  });
}

export function useAdmins(query: PageQuery) {
  const storeAdmins = useAdminStore((s) => s.admins);

  return useQuery<Page<Admin>>({
    queryKey: [...queryKeys.admins, query],
    queryFn: async () => {
      if (!isApiConnected) {
        let list = [...storeAdmins];

        if (query.isActive !== undefined) {
          list = list.filter((a) => a.isActive === query.isActive);
        }

        if (query.search) {
          const q = query.search.toLowerCase();

          list = list.filter((a) => a.username.toLowerCase().includes(q));
        }

        if (query.sortBy) {
          const dir = query.sortOrder === "asc" ? 1 : -1;

          list.sort((a, b) => {
            const av = String((a as any)[query.sortBy!] ?? "");
            const bv = String((b as any)[query.sortBy!] ?? "");

            return av.localeCompare(bv) * dir;
          });
        }

        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / limit));
        const items = list.slice((page - 1) * limit, page * limit);

        return { items, total, page, limit, totalPages };
      }

      const params: Record<string, string | number | boolean> = {
        page: query.page ?? 1,
        limit: query.limit ?? 20,
      };

      if (query.search) params.search = query.search;
      if (query.sortBy) {
        params.sortBy = query.sortBy;
        params.sortOrder = query.sortOrder ?? "desc";
      }

      if (query.isActive !== undefined) params.isActive = query.isActive;

      const res = await api.get(API_ENDPOINTS.admins.BASE, { params });

      return unwrap<Page<Admin>>(res.data);
    },
  });
}

function useSyncSelfSession() {
  const session = useSession();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);

  return async (updatedAdmin: Admin) => {
    if (!session?.user?.id || updatedAdmin.id !== session.user.id) return;

    let latest = updatedAdmin;

    if (isApiConnected) {
      try {
        const meRes = await api.get(API_ENDPOINTS.auth.ME);
        const meData = unwrap<Partial<Admin>>(meRes.data);

        latest = { ...updatedAdmin, ...meData };
      } catch {
        // Use mutated admin record if /auth/me fails
      }
    }

    await updateSessionUserPrivileges({
      username: latest.username,
      isActive: latest.isActive,
      isSuperAdmin: latest.isSuperAdmin,
      allPrivileges: latest.allPrivileges,
      privileges: latest.privileges,
    });

    setUser({
      id: latest.id,
      username: latest.username,
      email: session.user.email,
      isActive: latest.isActive,
      isSuperAdmin: latest.isSuperAdmin,
      allPrivileges: latest.allPrivileges,
      privileges: latest.privileges,
    });

    router.refresh();
  };
}

export function useCreateAdmin() {
  const qc = useQueryClient();
  const createDemo = useAdminStore((s) => s.createAdmin);

  return useMutation({
    mutationFn: async (body: CreateAdminBody) => {
      const payload: CreateAdminBody = {
        username: body.username.trim(),
        password: body.password,
        allPrivileges: body.allPrivileges,
        privileges: body.allPrivileges ? [] : body.privileges,
      };

      if (!isApiConnected) return createDemo(payload);

      const res = await api.post(API_ENDPOINTS.admins.BASE, payload);

      return unwrap<Admin>(res.data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admins });
      toast.success("Admin account created.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to create admin.");
      }
    },
  });
}

export function useUpdateAdmin() {
  const qc = useQueryClient();
  const updateDemo = useAdminStore((s) => s.updateAdmin);
  const syncSelf = useSyncSelfSession();

  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: UpdateAdminBody }) => {
      const payload: UpdateAdminBody = {};

      if (body.username !== undefined) payload.username = body.username.trim();
      if (body.password) payload.password = body.password;
      if (body.allPrivileges !== undefined) {
        payload.allPrivileges = body.allPrivileges;
      }

      if (body.privileges !== undefined) {
        payload.privileges = body.allPrivileges ? [] : body.privileges;
      }

      if (!isApiConnected) return updateDemo(id, payload);

      const res = await api.patch(API_ENDPOINTS.admins.BY_ID(id), payload);

      return unwrap<Admin>(res.data);
    },
    onSuccess: async (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.admins });
      await syncSelf(updated);
      toast.success("Admin account updated.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update admin.");
      }
    },
  });
}

export function useSetAdminPrivileges() {
  const qc = useQueryClient();
  const setDemoPrivileges = useAdminStore((s) => s.setPrivileges);
  const syncSelf = useSyncSelfSession();

  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: SetPrivilegesBody;
    }) => {
      const payload: SetPrivilegesBody = {
        allPrivileges: body.allPrivileges,
        privileges: body.allPrivileges ? [] : body.privileges,
      };

      if (!isApiConnected) return setDemoPrivileges(id, payload);

      const res = await api.patch(
        API_ENDPOINTS.admins.PRIVILEGES_BY_ID(id),
        payload
      );

      return unwrap<Admin>(res.data);
    },
    onSuccess: async (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.admins });
      await syncSelf(updated);
      toast.success("Privileges updated.");
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update privileges.");
      }
    },
  });
}

export function useUpdateAdminStatus() {
  const qc = useQueryClient();
  const setDemoStatus = useAdminStore((s) => s.setStatus);
  const session = useSession();
  const syncSelf = useSyncSelfSession();

  return useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      if (!isApiConnected) {
        return setDemoStatus(id, isActive, session?.user?.id);
      }

      const res = await api.patch(API_ENDPOINTS.admins.STATUS(id), {
        isActive,
      });

      return unwrap<Admin>(res.data);
    },
    onSuccess: async (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.admins });
      await syncSelf(updated);
      toast.success(
        updated.isActive ? "Admin account activated." : "Admin account deactivated."
      );
    },
    onError: (err: any) => {
      if (!isApiConnected) {
        toast.error(err?.message || "Failed to update status.");
      }
    },
  });
}
