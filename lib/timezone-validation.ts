/**
 * Timezone validation utilities
 */

/**
 * List of valid IANA timezone identifiers
 * This is a subset - full list has ~600 timezones
 * Common ones are included here for validation
 */
const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'America/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Rome',
  'Europe/Madrid',
  'Europe/Amsterdam',
  'Europe/Stockholm',
  'Europe/Zurich',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Asia/Singapore',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Bangkok',
  'Asia/Seoul',
  'Australia/Sydney',
  'Australia/Melbourne',
  'Australia/Brisbane',
  'Pacific/Auckland',
  'America/Toronto',
  'America/Vancouver',
  'America/Mexico_City',
  'America/Sao_Paulo',
  'America/Buenos_Aires',
];

/**
 * Validate if a timezone string is a valid IANA timezone identifier
 * Uses Intl API to check validity
 */
export function isValidTimezone(timezone: string | null | undefined): boolean {
  if (!timezone || typeof timezone !== 'string') {
    return false;
  }

  try {
    // Use Intl API to validate timezone
    // This will throw if timezone is invalid
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Normalize timezone string
 * Returns valid timezone or null
 */
export function normalizeTimezone(
  timezone: string | null | undefined
): string | null {
  if (!timezone || typeof timezone !== 'string') {
    return null;
  }

  // Trim whitespace
  const trimmed = timezone.trim();

  // Check if valid
  if (isValidTimezone(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Get default timezone (UTC)
 */
export function getDefaultTimezone(): string {
  return 'UTC';
}

