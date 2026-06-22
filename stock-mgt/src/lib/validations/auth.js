import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("The Email must be correct format"),
  password: z
    .string()
    .trim()
    .min(6, "The Password field must be atleast 6 characters..."),
});
