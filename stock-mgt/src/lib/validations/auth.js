import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "The Email Address field is required.")
    .email("The Email Address field format is invalid."),

  password: z.string().trim().min(1, "The Password field is required."),
});
