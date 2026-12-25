"use client";

import { useRouter } from "next/navigation";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { login } from "@/lib/authentication";
import { useAuthStore } from "@/store/authStore";
import { ADMIN_PRIVILEGES } from "@/types/dto/admin.dto";
import type { LoginRequest } from "@/types/dto/auth.dto";

export const { getAuthData, clearAuthData } = useAuthStore.getState();

function getFriendlyErrorMessage(errorMessage: string): string {
  const errorMap: Record<string, string> = {
    INVALID_LOGIN_CREDENTIALS: "Invalid username or password. Please try again.",
  };

  const friendlyMessage = errorMap[errorMessage.toUpperCase().trim()];

  if (friendlyMessage) {
    return friendlyMessage;
  }

  if (/^[A-Z_]+$/.test(errorMessage.trim())) {
    return "Unable to log in. Please check your credentials and try again.";
  }

  return errorMessage || "An unexpected error occurred. Please try again.";
}

export function useLoginMutation() {
  const router = useRouter();
  const setAuthData = useAuthStore((state) => state.setAuthData);
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const result = await login(data);

      if (result.status === "FAIL" || result.status === "failed") {
        throw new Error(result.message ?? "Invalid username or password.");
      }

      if (result.data) {
        setAuthData(result.data);
        const u = result.data.user;
        const privs = (u.customClaims?.privileges || u.privileges || []) as any[];
        const isSuper = u.role === "super_admin";

        setUser({
          id: u.uid,
          username: u.displayName,
          email: u.email,
          isActive: u.customClaims?.isActive ?? true,
          isSuperAdmin: isSuper,
          allPrivileges: isSuper || privs.includes("all") || privs.length === ADMIN_PRIVILEGES.length,
          privileges: privs.includes("all") ? [...ADMIN_PRIVILEGES] : privs,
        });
      }

      return result;
    },
    onSuccess: () => {
      toast.success("Logged in successfully.");
      router.push("/dashboard");
    },
    onError: (error) => {
      const friendlyMessage = getFriendlyErrorMessage(error.message);

      toast.error(friendlyMessage);
    },
  });
}
