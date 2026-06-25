import { z } from "zod";

export const userSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "The Name field is required")
      .max(50, "The Name Field must be under 50 character"),
    email: z
      .string()
      .trim()
      .min(1, "The Email Address field is required.")
      .email("The Email Address field format is invalid."),

    password: z.string().trim().min(1, "The Password field is required."),
    confirm_password: z
      .string()
      .trim()
      .min(1, "The Confirm Password field is required."),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });
