import { z } from "zod";

import { userSchema } from "./user.dto";

export const loginRequestSchema = z.object({
  username: z.string().min(1, { message: "Username is required." }),
  password: z.string().min(1, { message: "Password is required." }),
  rememberMe: z.boolean().optional(),
});

export const loginResponseDataSchema = z.object({
  message: z.string(),
  idToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.string(),
  user: userSchema,
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type LoginResponseData = z.infer<typeof loginResponseDataSchema>;
