import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  type BasicInfoValues,
  type RolePermissionsValues,
  defaultBasicInfoValues,
  defaultRolePermissionsValues,
} from "@/schemas/user.schema";

interface UserFormState {
  mode: "add" | "edit";
  editUserId: string | null;

  basicInfo: Partial<BasicInfoValues>;
  rolePermissions: Partial<RolePermissionsValues>;

  setMode: (mode: "add" | "edit", userId?: string) => void;
  setBasicInfo: (data: Partial<BasicInfoValues>) => void;
  setRolePermissions: (data: Partial<RolePermissionsValues>) => void;

  /** Load all form data at once (for edit mode) */
  loadFormData: (data: {
    basicInfo: Partial<BasicInfoValues>;
    rolePermissions: Partial<RolePermissionsValues>;
  }) => void;

  updateBasicField: <K extends keyof BasicInfoValues>(
    field: K,
    value: BasicInfoValues[K]
  ) => void;

  updateRoleField: <K extends keyof RolePermissionsValues>(
    field: K,
    value: RolePermissionsValues[K]
  ) => void;

  resetForm: () => void;
  resetStep: (step: 1 | 2) => void;
}

const initialState = {
  mode: "add" as const,
  editUserId: null as string | null,
  basicInfo: defaultBasicInfoValues as Partial<BasicInfoValues>,
  rolePermissions: defaultRolePermissionsValues as Partial<RolePermissionsValues>,
};

export const useUserFormStore = create<UserFormState>()(
  persist(
    (set) => ({
      ...initialState,

      setMode: (mode, userId) =>
        set({
          mode,
          editUserId: userId || null,
        }),

      loadFormData: (data) =>
        set({
          basicInfo: data.basicInfo,
          rolePermissions: data.rolePermissions,
        }),

      setBasicInfo: (data) =>
        set((state) => ({
          basicInfo: { ...state.basicInfo, ...data },
        })),

      setRolePermissions: (data) =>
        set((state) => ({
          rolePermissions: { ...state.rolePermissions, ...data },
        })),

      updateBasicField: (field, value) =>
        set((state) => ({
          basicInfo: { ...state.basicInfo, [field]: value },
        })),

      updateRoleField: (field, value) =>
        set((state) => ({
          rolePermissions: { ...state.rolePermissions, [field]: value },
        })),

      resetForm: () => set(initialState),

      resetStep: (step) =>
        set((state) => {
          switch (step) {
            case 1:
              return { ...state, basicInfo: defaultBasicInfoValues };
            case 2:
              return { ...state, rolePermissions: defaultRolePermissionsValues };
            default:
              return state;
          }
        }),
    }),
    {
      name: "user-form-storage",
      partialize: (state) => ({
        mode: state.mode,
        editUserId: state.editUserId,
        basicInfo: state.basicInfo,
        rolePermissions: state.rolePermissions,
      }),
    }
  )
);
