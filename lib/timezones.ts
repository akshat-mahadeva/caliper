// Curated list of common IANA timezones for user selection
export interface TimezoneOption {
  value: string; // IANA timezone name
  label: string; // Display label
  offset: string; // UTC offset for reference
}

export const COMMON_TIMEZONES: TimezoneOption[] = [
  // North America
  {
    value: "America/New_York",
    label: "Eastern Time (US & Canada)",
    offset: "UTC-05:00",
  },
  {
    value: "America/Chicago",
    label: "Central Time (US & Canada)",
    offset: "UTC-06:00",
  },
  {
    value: "America/Denver",
    label: "Mountain Time (US & Canada)",
    offset: "UTC-07:00",
  },
  {
    value: "America/Los_Angeles",
    label: "Pacific Time (US & Canada)",
    offset: "UTC-08:00",
  },
  { value: "America/Anchorage", label: "Alaska", offset: "UTC-09:00" },
  { value: "Pacific/Honolulu", label: "Hawaii", offset: "UTC-10:00" },
  { value: "America/Toronto", label: "Toronto", offset: "UTC-05:00" },
  { value: "America/Vancouver", label: "Vancouver", offset: "UTC-08:00" },
  { value: "America/Mexico_City", label: "Mexico City", offset: "UTC-06:00" },

  // Europe
  { value: "Europe/London", label: "London", offset: "UTC+00:00" },
  {
    value: "Europe/Paris",
    label: "Paris, Brussels, Amsterdam",
    offset: "UTC+01:00",
  },
  {
    value: "Europe/Berlin",
    label: "Berlin, Frankfurt, Rome",
    offset: "UTC+01:00",
  },
  { value: "Europe/Madrid", label: "Madrid", offset: "UTC+01:00" },
  { value: "Europe/Zurich", label: "Zurich", offset: "UTC+01:00" },
  { value: "Europe/Athens", label: "Athens, Helsinki", offset: "UTC+02:00" },
  {
    value: "Europe/Moscow",
    label: "Moscow, St. Petersburg",
    offset: "UTC+03:00",
  },
  { value: "Europe/Istanbul", label: "Istanbul", offset: "UTC+03:00" },

  // Asia
  { value: "Asia/Dubai", label: "Dubai, Abu Dhabi", offset: "UTC+04:00" },
  { value: "Asia/Karachi", label: "Karachi", offset: "UTC+05:00" },
  {
    value: "Asia/Kolkata",
    label: "India Standard Time (IST)",
    offset: "UTC+05:30",
  },
  { value: "Asia/Dhaka", label: "Dhaka", offset: "UTC+06:00" },
  { value: "Asia/Bangkok", label: "Bangkok, Jakarta", offset: "UTC+07:00" },
  { value: "Asia/Singapore", label: "Singapore", offset: "UTC+08:00" },
  { value: "Asia/Hong_Kong", label: "Hong Kong", offset: "UTC+08:00" },
  { value: "Asia/Shanghai", label: "Beijing, Shanghai", offset: "UTC+08:00" },
  { value: "Asia/Tokyo", label: "Tokyo, Osaka", offset: "UTC+09:00" },
  { value: "Asia/Seoul", label: "Seoul", offset: "UTC+09:00" },

  // Australia & Pacific
  {
    value: "Australia/Sydney",
    label: "Sydney, Melbourne",
    offset: "UTC+11:00",
  },
  { value: "Australia/Brisbane", label: "Brisbane", offset: "UTC+10:00" },
  { value: "Australia/Perth", label: "Perth", offset: "UTC+08:00" },
  { value: "Pacific/Auckland", label: "Auckland", offset: "UTC+13:00" },
  { value: "Pacific/Fiji", label: "Fiji", offset: "UTC+12:00" },

  // South America
  {
    value: "America/Sao_Paulo",
    label: "São Paulo, Brasília",
    offset: "UTC-03:00",
  },
  {
    value: "America/Argentina/Buenos_Aires",
    label: "Buenos Aires",
    offset: "UTC-03:00",
  },
  { value: "America/Santiago", label: "Santiago", offset: "UTC-03:00" },
  { value: "America/Bogota", label: "Bogotá, Lima", offset: "UTC-05:00" },

  // Africa & Middle East
  { value: "Africa/Cairo", label: "Cairo", offset: "UTC+02:00" },
  {
    value: "Africa/Johannesburg",
    label: "Johannesburg, Pretoria",
    offset: "UTC+02:00",
  },
  { value: "Africa/Lagos", label: "Lagos", offset: "UTC+01:00" },
  { value: "Africa/Nairobi", label: "Nairobi", offset: "UTC+03:00" },

  // UTC
  {
    value: "UTC",
    label: "UTC (Coordinated Universal Time)",
    offset: "UTC+00:00",
  },
];

/**
 * Validate if a timezone string is a valid IANA timezone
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
 * Get timezone display label from value
 */
export function getTimezoneLabel(value: string): string {
  const found = COMMON_TIMEZONES.find((tz) => tz.value === value);
  return found ? found.label : value;
}

/**
 * Get current UTC offset for a timezone
 */
export function getTimezoneOffset(timezone: string): string {
  try {
    const date = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(date);
    const offsetPart = parts.find((part) => part.type === "timeZoneName");
    return offsetPart?.value || "UTC";
  } catch {
    return "UTC";
  }
}
