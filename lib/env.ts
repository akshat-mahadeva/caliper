import { z } from "zod";

const envSchema = z.object({
  // Node environment
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  // Database
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

  // Google OAuth
  GOOGLE_CLIENT_ID: z.string().min(1, "GOOGLE_CLIENT_ID is required"),
  GOOGLE_CLIENT_SECRET: z.string().min(1, "GOOGLE_CLIENT_SECRET is required"),
  GOOGLE_REDIRECT_URI: z.string().min(1, "GOOGLE_REDIRECT_URI is required"),

  // Google APIs
  GOOGLE_CALENDAR_API: z
    .string()
    .url()
    .default("https://www.googleapis.com/calendar/v3"),
  GOOGLE_GMAIL_API: z
    .string()
    .default("https://gmail.googleapis.com/gmail/v1/users/me"),

  // Application URLs
  NEXT_PUBLIC_BASE_URL: z.string().min(1, "NEXT_PUBLIC_BASE_URL is required"),
  NEXT_PUBLIC_SERVER_URL: z.string().optional(),
  RESEND_API_KEY: z.string().min(1, "RESEND_API_KEY is required"),
  RISINLOOP_ADMIN_EMAIL: z.string().min(1, "RISINLOOP_ADMIN_EMAIL is required"),

  // Third-party API Keys
  GROQ_API_KEY: z.string().min(1, "GROQ_API_KEY is required"),
  ELEVENLABS_API_KEY: z.string().optional(),
  ELEVENLABS_AGENT_ID: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),

  // Security - Encryption key for tokens (32 characters)
  ENCRYPTION_KEY: z
    .string()
    .length(32, "ENCRYPTION_KEY must be exactly 32 characters")
    .optional(), // Optional during initial setup

  // Project metadata
  PROJECT_ID: z.string().optional(),
});

// Parse and validate environment variables
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.issues
        .map((err) => `${err.path.join(".")}: ${err.message}`)
        .join("\n");

      console.error("❌ Environment validation failed:");
      console.error(missingVars);

      throw new Error(
        `Missing or invalid environment variables. Check your .env file.`
      );
    }
    throw error;
  }
}

export const env = validateEnv();

// Type-safe environment variables
export type Env = z.infer<typeof envSchema>;
