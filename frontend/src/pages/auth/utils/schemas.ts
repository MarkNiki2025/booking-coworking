import { z } from "zod";

// Messages are Validation keys, translated in the form, so schemas stay language-free.
// Limits match the backend DTOs.
export const loginSchema = z.object({
  email: z.email("isEmail"),
  password: z.string().min(1, "isNotEmpty"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "isNotEmpty").max(100, "maxLength"),
  email: z.email("isEmail").max(191, "maxLength"),
  password: z.string().min(8, "minLength").max(72, "maxLength"),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

/** First error message per field, e.g. { email: "isEmail" } */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    result[field] ??= issue.message;
  }
  return result;
}
