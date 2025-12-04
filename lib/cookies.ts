/**
 * Cookie utility functions for client-side cookie management
 * Works in both regular and incognito mode
 */

/**
 * Set a cookie with optional expiration days
 */
export function setCookie(
  name: string,
  value: string,
  days: number = 365
): void {
  if (typeof document === "undefined") return;

  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);

  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

/**
 * Get a cookie value by name
 */
export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;

  const nameEQ = name + "=";
  const ca = document.cookie.split(";");

  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }

  return null;
}

/**
 * Delete a cookie
 */
export function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;

  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

/**
 * Get session ID for a campaign from cookie
 */
export function getSessionId(publicId: string): string | null {
  return getCookie(`session-${publicId}`);
}

/**
 * Set session ID for a campaign in cookie
 */
export function setSessionId(publicId: string, sessionId: string): void {
  setCookie(`session-${publicId}`, sessionId, 365);
}

/**
 * Delete session ID for a campaign
 */
export function deleteSessionId(publicId: string): void {
  deleteCookie(`session-${publicId}`);
}

