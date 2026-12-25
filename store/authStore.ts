
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import type { AdminPrivilege } from "@/types/dto/admin.dto";
import type { LoginResponseData } from "@/types/dto/auth.dto";

export interface AuthUser {
  id: string;
  username: string;
  email?: string;
  isActive: boolean;
  isSuperAdmin: boolean;
  allPrivileges: boolean;
  privileges: AdminPrivilege[];
}

interface AuthState {
  authData: LoginResponseData | null;
  user: AuthUser | null;
  accessToken: string | null;
  setAuthData: (data: LoginResponseData) => void;
  setUser: (user: AuthUser | null) => void;
  setAccessToken: (token: string | null) => void;
  clearAuthData: () => void;
  getAuthData: () => LoginResponseData | null;
  can: (section: AdminPrivilege) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      authData: null,
      user: null,
      accessToken: null,

      setAuthData: (data: LoginResponseData) => {
        set({ authData: data, accessToken: data.idToken });
      },

      setUser: (user: AuthUser | null) => {
        set({ user });
      },

      setAccessToken: (accessToken: string | null) => {
        set({ accessToken });
      },

      clearAuthData: () => {
        set({ authData: null, user: null, accessToken: null });
      },

      getAuthData: () => {
        return get().authData;
      },

      can: (section: AdminPrivilege) => {
        const user = get().user;

        if (!user) return false;

        return Boolean(user.allPrivileges || user.privileges?.includes(section));
      },
    }),
    {
      name: "heighta-auth-store",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
