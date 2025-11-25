// Centralized validation exports
export * from "./campaign.schema";
export * from "./lead.schema";
export * from "./session.schema";
export * from "./email.schema";
export * from "./calendar.schema";
export * from "./user.schema";
export * from "./availability.schema";
export * from "./public.schema";
export * from "./dashboard.schema";

// Re-export validation utilities
export { validateInput, validateOrThrow } from "./validator";
