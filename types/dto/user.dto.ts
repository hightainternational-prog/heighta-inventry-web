import { z } from "zod";

export const userSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  displayName: z.string(),
  emailVerified: z.boolean(),
  role: z.string(),
  customClaims: z.object({
    role: z.string(),
    privileges: z.array(z.string()),
    isActive: z.boolean().optional(),
  }).optional(),
  
  // Keeping these at top level for backward compatibility if needed, or mapping them
  privileges: z.array(z.string()).optional(), 
});

export type User = z.infer<typeof userSchema>;