/**
 * IP-based timezone detection using ipapi.co
 * Free tier: 30,000 requests/month
 * Fallback for when client-side detection is unavailable
 */

export interface IPTimezoneResponse {
  timezone?: string;
  country?: string;
  city?: string;
}

/**
 * Get timezone from IP address using ipapi.co
 * Returns null on error or if API is unavailable
 */
export async function getTimezoneFromIP(ip: string): Promise<string | null> {
  // Skip private/local IPs
  if (
    !ip ||
    ip === "::1" ||
    ip === "127.0.0.1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    ip.startsWith("172.")
  ) {
    return null;
  }

  try {
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: {
        "User-Agent": "Caliper/1.0",
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      console.warn(`IP geolocation API failed: ${response.status}`);
      return null;
    }

    const data = (await response.json()) as IPTimezoneResponse;

    if (data.timezone) {
      console.log(
        `Detected timezone from IP ${ip}: ${data.timezone} (${data.city}, ${data.country})`
      );
      return data.timezone;
    }

    return null;
  } catch (error) {
    console.error("Error fetching timezone from IP:", error);
    return null;
  }
}

/**
 * Get IP address from Next.js headers
 * Handles various proxy headers (Vercel, Cloudflare, etc.)
 */
export function getClientIP(headers: Headers): string | null {
  // Try common headers in order of preference
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    // x-forwarded-for can be comma-separated list, take first
    return forwardedFor.split(",")[0].trim();
  }

  const realIP = headers.get("x-real-ip");
  if (realIP) return realIP;

  const cfConnectingIP = headers.get("cf-connecting-ip"); // Cloudflare
  if (cfConnectingIP) return cfConnectingIP;

  const trueClientIP = headers.get("true-client-ip"); // Akamai/Cloudflare
  if (trueClientIP) return trueClientIP;

  return null;
}
