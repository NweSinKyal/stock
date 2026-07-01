import { ZodError } from 'zod';

export function formatZodErrors(error) {
  const formatted = {};
  for (const issue of error.issues) {
    const path = issue.path.join('.');
    if (!formatted[path]) {
      formatted[path] = issue.message;
    }
  }
  return formatted;
}
