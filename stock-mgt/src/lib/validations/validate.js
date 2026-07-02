// src/lib/validate.js
export function formatZodErrors(zodError) {
  const errors = {};
  zodError.errors.forEach((err) => {
    const path = err.path.join(".");
    if (path) {
      errors[path] = err.message;
    }
  });
  return errors;
}
