import { z } from "zod";

// Login Schema with refine for better control
export const loginSchema = z
  .object({
    email: z.string().min(1, "The Email Address is required"),
    password: z.string().min(1, "The Password field is required"),
  })
  .refine(
    (data) => {
      // Only validate email format if email is not empty
      if (data.email && data.email.length > 0) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(data.email);
      }
      return true; 
    },
    {
      message: "The Email Address field format is invalid",
      path: ["email"],
    },
  );

export function formatZodErrors(error) {
  const issues = error?.issues || error?.errors || [];

  if (!Array.isArray(issues) || issues.length === 0) {
    return {};
  }

  const errors = {};
  issues.forEach((issue) => {
    if (issue.path && issue.path[0]) {
      errors[issue.path[0]] = issue.message;
    }
  });

  return errors;
}
