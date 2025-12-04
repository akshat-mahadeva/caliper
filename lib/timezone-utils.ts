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

/**
 * Convert a time from source timezone to target timezone
 * Takes a date and time, creates datetime in source timezone, converts to target timezone
 * Returns ISO string in target timezone format
 * 
 * @param date - The date to use (Date object or date string like "2024-12-05")
 * @param time - Time string in source timezone (e.g., "16:00", "4:00 PM", "4pm")
 * @param sourceTimezone - IANA timezone of the source (e.g., "Asia/Calcutta")
 * @param targetTimezone - IANA timezone to convert to (e.g., "UTC")
 * @returns ISO string in target timezone format (e.g., "2024-12-05T10:30:00+00:00")
 */
export function convertTimeBetweenTimezones(
  date: Date | string,
  time: string,
  sourceTimezone: string,
  targetTimezone: string
): string {
  try {
    // Parse the date
    const baseDate = typeof date === "string" ? new Date(date) : date;
    const year = baseDate.getFullYear();
    const month = baseDate.getMonth() + 1;
    const day = baseDate.getDate();
    
    // Parse time string (handle formats like "16:00", "4:00 PM", "4pm")
    let hours = 0;
    let minutes = 0;
    
    const timeLower = time.toLowerCase().trim();
    
    // Handle "4pm", "4:30pm", "16:00", "4:00 PM" formats
    if (timeLower.includes("pm") || timeLower.includes("am")) {
      const isPM = timeLower.includes("pm");
      const timePart = timeLower.replace(/[ap]m/g, "").trim();
      const [h, m = "0"] = timePart.split(":").map(s => s.trim());
      hours = parseInt(h, 10);
      if (isPM && hours !== 12) hours += 12;
      if (!isPM && hours === 12) hours = 0;
      minutes = parseInt(m, 10);
    } else {
      // 24-hour format
      const [h, m = "0"] = time.split(":").map(s => s.trim());
      hours = parseInt(h, 10);
      minutes = parseInt(m, 10);
    }
    
    // Create a date string in ISO format (YYYY-MM-DDTHH:MM:SS)
    const dateTimeStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
    
    // Create a Date object representing this time in the source timezone
    // We do this by creating a date and then using Intl to interpret it in source timezone
    // Step 1: Create a date that represents midnight UTC on this date
    const utcMidnight = new Date(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T00:00:00Z`);
    
    // Step 2: Get what time it is in source timezone at this UTC moment
    const sourceFormatter = new Intl.DateTimeFormat("en", {
      timeZone: sourceTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    
    const sourceParts = sourceFormatter.formatToParts(utcMidnight);
    const sourceHourAtUTC = parseInt(sourceParts.find(p => p.type === "hour")?.value || "0");
    const sourceMinuteAtUTC = parseInt(sourceParts.find(p => p.type === "minute")?.value || "0");
    
    // Step 3: Calculate the UTC time that corresponds to our desired time in source timezone
    // If it's 4pm (16:00) in source timezone, and source is UTC+5:30, then UTC is 10:30
    // We need to find the UTC time where source timezone shows our desired time
    const desiredHour = hours;
    const desiredMinute = minutes;
    
    // Calculate offset: how many hours/minutes difference between UTC midnight and source midnight
    const hourDiff = sourceHourAtUTC;
    const minuteDiff = sourceMinuteAtUTC;
    
    // The UTC time that gives us desired time in source = desired time - offset
    let utcHour = desiredHour - hourDiff;
    let utcMinute = desiredMinute - minuteDiff;
    
    // Handle minute overflow
    if (utcMinute < 0) {
      utcMinute += 60;
      utcHour -= 1;
    }
    if (utcHour < 0) {
      utcHour += 24;
    }
    
    // Create UTC date with calculated time
    const utcDate = new Date(Date.UTC(year, month - 1, day, utcHour, utcMinute, 0));
    
    // Step 4: Format this UTC date in target timezone
    return convertToTimezoneISO(utcDate.toISOString(), targetTimezone);
  } catch (error) {
    console.error("Error converting time between timezones:", error);
    throw error;
  }
}
