import crypto from "crypto";
import { env } from "./env";

const ALGORITHM = "aes-256-gcm";

/**
 * Encrypt sensitive data (OAuth tokens)
 * Uses AES-256-GCM for authenticated encryption
 */
export function encrypt(text: string): string {
  if (!text) return text;

  // If no encryption key, return plain text (for backward compatibility during migration)
  if (!env.ENCRYPTION_KEY) {
    console.warn("⚠️ ENCRYPTION_KEY not set - storing tokens in plain text");
    return text;
  }

  const key = Buffer.from(env.ENCRYPTION_KEY, "utf-8");
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();

  // Format: iv:authTag:encrypted
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

/**
 * Decrypt sensitive data (OAuth tokens)
 */
export function decrypt(encryptedText: string): string {
  if (!encryptedText) return encryptedText;

  // If no encryption key, assume plain text (for backward compatibility)
  if (!env.ENCRYPTION_KEY) {
    return encryptedText;
  }

  // Check if data is encrypted (contains colons)
  if (!encryptedText.includes(":")) {
    // Plain text - return as is (backward compatibility)
    return encryptedText;
  }

  try {
    const [ivHex, authTagHex, encrypted] = encryptedText.split(":");

    if (!ivHex || !authTagHex || !encrypted) {
      // Invalid format, assume plain text
      return encryptedText;
    }

    const key = Buffer.from(env.ENCRYPTION_KEY, "utf-8");
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  } catch (error) {
    // Decryption failed, assume plain text (backward compatibility)
    console.error("Decryption failed, returning original value:", error);
    return encryptedText;
  }
}

/**
 * Check if a value is encrypted
 */
export function isEncrypted(value: string): boolean {
  if (!value) return false;
  // Encrypted values have format: iv:authTag:encrypted (3 parts separated by colons)
  const parts = value.split(":");
  return parts.length === 3 && parts.every((part) => part.length > 0);
}
