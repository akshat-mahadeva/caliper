import { z } from "zod";

/**
 * Type-safe validation result
 */
export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; errors?: z.ZodIssue[] };

/**
 * Validate input data against a Zod schema
 * Returns a type-safe result object
 */
export function validateInput<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  try {
    const result = schema.safeParse(data);

    if (result.success) {
      return { success: true, data: result.data };
    }

    // Format error message
    const firstError = result.error.issues[0];
    const errorMessage = firstError
      ? `${firstError.path.join(".")}: ${firstError.message}`
      : "Validation failed";

    return {
      success: false,
      error: errorMessage,
      errors: result.error.issues,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Validation error",
    };
  }
}

/**
 * Validate input and throw on error (for simpler server action flow)
 */
export function validateOrThrow<T>(schema: z.ZodSchema<T>, data: unknown): T {
  const result = validateInput(schema, data);

  if (!result.success) {
    throw new Error(result.error);
  }

  return result.data;
}
