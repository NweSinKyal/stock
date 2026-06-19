
import { z } from 'zod';

// Login Schema with refine for better control
export const loginSchema = z.object({
  email: z.string().min(1, 'The Email Address is required'),
  password: z.string().min(1, 'The Password field is required'),
}).refine(
  (data) => {
    // Only validate email format if email is not empty
    if (data.email && data.email.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(data.email);
    }
    return true; // Skip validation if email is empty
  },
  {
    message: 'The Email Address field format is invalid',
    path: ['email'],
  }
);

// Helper function to format Zod errors - Zod v4 compatible
export function formatZodErrors(error) {
  console.log('🔍 formatZodErrors called with:', error);
  
  // Zod v4 uses 'issues' instead of 'errors'
  const issues = error?.issues || error?.errors || [];
  
  if (!Array.isArray(issues) || issues.length === 0) {
    console.log('❌ No issues to format');
    return {};
  }
  
  const errors = {};
  issues.forEach((issue) => {
    console.log('📝 Processing issue:', issue);
    if (issue.path && issue.path[0]) {
      errors[issue.path[0]] = issue.message;
    }
  });
  
  console.log('✅ Formatted errors:', errors);
  return errors;
}