/**
 * Timezone utility functions for converting and formatting times across different timezones
 */

/**
 * Format a date/time to show in both owner and lead timezones
 * Example: "Your time: Jan 15, 2024 at 2:00 PM PST • Owner's time: Jan 15, 2024 at 5:30 PM IST"
 */
export function formatDualTimezone(
  dateTimeISO: string,
  ownerTimezone: string,
  leadTimezone: string | null,
  ownerLabel: string = "Our time",
  leadLabel: string = "Your time"
): string {
  const date = new Date(dateTimeISO);

  // Format for owner's timezone
  const ownerFormatted = new Intl.DateTimeFormat("en-US", {
    timeZone: ownerTimezone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  const ownerTZAbbr = getTimezoneAbbreviation(ownerTimezone);

  // If no lead timezone, only show owner time
  if (!leadTimezone || leadTimezone === ownerTimezone) {
    return `${ownerFormatted} ${ownerTZAbbr}`;
  }

  // Format for lead's timezone
  const leadFormatted = new Intl.DateTimeFormat("en-US", {
    timeZone: leadTimezone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  const leadTZAbbr = getTimezoneAbbreviation(leadTimezone);

  return `${leadLabel}: ${leadFormatted} ${leadTZAbbr} • ${ownerLabel}: ${ownerFormatted} ${ownerTZAbbr}`;
}

/**
 * Get timezone abbreviation (e.g., "PST", "IST", "GMT")
 */
export function getTimezoneAbbreviation(timezone: string): string {
  try {
    const date = new Date();
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "short",
    }).format(date);

    // Extract abbreviation from formatted string (e.g., "11/25/2025, PST")
    const parts = formatted.split(", ");
    return parts[parts.length - 1] || timezone;
  } catch {
    return timezone;
  }
}

/**
 * Get timezone offset in hours (e.g., +5.5 for IST, -8 for PST)
 */
export function getTimezoneOffset(timezone: string): number {
  try {
    const date = new Date();
    const utcDate = new Date(date.toLocaleString("en-US", { timeZone: "UTC" }));
    const tzDate = new Date(
      date.toLocaleString("en-US", { timeZone: timezone })
    );
    return (tzDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
  } catch {
    return 0;
  }
}

/**
 * Convert ISO datetime string to specific timezone and format as ISO with offset
 * Example: convertToTimezoneISO("2024-01-15T10:00:00Z", "Asia/Kolkata") → "2024-01-15T15:30:00+05:30"
 */
export function convertToTimezoneISO(
  dateTimeISO: string,
  targetTimezone: string
): string {
  try {
    const date = new Date(dateTimeISO);

    // Get the date in target timezone
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone: targetTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);

    // Get offset
    const offset = getTimezoneOffset(targetTimezone);
    const offsetHours = Math.floor(Math.abs(offset));
    const offsetMinutes = Math.round((Math.abs(offset) % 1) * 60);
    const offsetSign = offset >= 0 ? "+" : "-";
    const offsetString = `${offsetSign}${String(offsetHours).padStart(
      2,
      "0"
    )}:${String(offsetMinutes).padStart(2, "0")}`;

    // Format: YYYY-MM-DDTHH:MM:SS+HH:MM
    const [datePart, timePart] = formatted.split(", ");
    return `${datePart}T${timePart}${offsetString}`;
  } catch (error) {
    console.error("Error converting to timezone ISO:", error);
    return dateTimeISO;
  }
}

/**
 * Format date for human-readable display in a specific timezone
 */
export function formatInTimezone(
  dateTimeISO: string,
  timezone: string,
  options?: Intl.DateTimeFormatOptions
): string {
  try {
    const date = new Date(dateTimeISO);
    const defaultOptions: Intl.DateTimeFormatOptions = {
      timeZone: timezone,
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      ...options,
    };

    return new Intl.DateTimeFormat("en-US", defaultOptions).format(date);
  } catch (error) {
    console.error("Error formatting in timezone:", error);
    return dateTimeISO;
  }
}

/**
 * Validate if a timezone is valid IANA timezone
 */
export function isValidTimezone(timezone: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}
