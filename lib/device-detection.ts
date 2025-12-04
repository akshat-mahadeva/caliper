/**
 * Device detection utility functions
 * Detects device type (mobile/tablet/desktop) from user agent
 */

export type DeviceType = "mobile" | "tablet" | "desktop";

/**
 * Detect device type from user agent string
 * @param userAgent - User agent string (defaults to navigator.userAgent if available)
 * @returns Device type: 'mobile', 'tablet', or 'desktop'
 */
export function detectDeviceType(userAgent?: string): DeviceType {
  // Get user agent from parameter or browser
  const ua = (userAgent || (typeof window !== "undefined" ? navigator.userAgent : "")).toLowerCase();

  if (!ua) {
    return "desktop"; // Default fallback
  }

  // Check for mobile devices
  if (/android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
    // Check if tablet (larger screens, specific tablet indicators)
    if (/ipad|android(?!.*mobile)|tablet/i.test(ua)) {
      return "tablet";
    }
    return "mobile";
  }

  // Check for tablet (standalone tablet indicators)
  if (/ipad|android(?!.*mobile)|tablet/i.test(ua)) {
    return "tablet";
  }

  // Default to desktop
  return "desktop";
}

/**
 * Parse device type from user agent on server-side
 * Useful as fallback when client-side detection is unavailable
 */
export function parseDeviceFromUserAgent(userAgent: string | null | undefined): DeviceType {
  if (!userAgent) {
    return "desktop";
  }
  return detectDeviceType(userAgent);
}

