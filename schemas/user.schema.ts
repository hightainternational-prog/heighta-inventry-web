import * as z from "zod";

// ==================== Step 1: Basic Info Schema ====================
export const basicInfoSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  phone: z.string().optional(),
  avatar: z.string().optional(),
});

export type BasicInfoValues = z.infer<typeof basicInfoSchema>;

// ==================== Step 2: Role & Permissions Schema ====================
export const rolePermissionsSchema = z.object({
  role: z.string().min(1, "Role is required"),
  department: z.string().min(1, "Department is required"),
  permissions: z.array(z.string()).min(1, "At least one permission is required"),
  bio: z.string().optional(),
});

export type RolePermissionsValues = z.infer<typeof rolePermissionsSchema>;

// ==================== Combined User Schema ====================
export const userSchema = z.object({
  basicInfo: basicInfoSchema,
  rolePermissions: rolePermissionsSchema,
});

export type UserFormValues = z.infer<typeof userSchema>;

// ==================== Default Values ====================
export const defaultBasicInfoValues: Partial<BasicInfoValues> = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  avatar: "",
};

export const defaultRolePermissionsValues: Partial<RolePermissionsValues> = {
  role: "",
  department: "",
  permissions: [],
  bio: "",
};
