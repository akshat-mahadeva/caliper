// app/api/auth/callback/route.ts
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { upsertUserFromGoogle } from "@/actions/user.actions";
import { getClientIP, getTimezoneFromIP } from "@/lib/ip-timezone";
import { normalizeTimezone } from "@/lib/timezone-validation";
import { env } from "@/lib/env";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");

    if (!code) {
      return NextResponse.redirect(
        new URL("/login?error=missing_code", req.url)
      );
    }

    // Extract timezone from OAuth state (client-side detected)
    let detectedTimezone: string | undefined;
    if (state) {
      try {
        const stateData = JSON.parse(state);
        const rawTimezone = stateData.timezone;
        // Normalize and validate timezone from state
        detectedTimezone = normalizeTimezone(rawTimezone) || undefined;
      } catch {
        // Invalid state, ignore
      }
    }

    // Fallback to IP-based detection if client didn't provide valid timezone
    if (!detectedTimezone) {
      try {
        const headersList = await headers();
        const clientIP = getClientIP(headersList);
        if (clientIP) {
          const ipTimezone = await getTimezoneFromIP(clientIP);
          // Normalize IP-detected timezone
          detectedTimezone = normalizeTimezone(ipTimezone) || undefined;
        }
      } catch (error) {
        console.error("Error detecting timezone from IP:", error);
      }
    }

    // Only pass timezone if we successfully detected and validated one
    const timezone = detectedTimezone;

    // Build body as URL-encoded string
    const body = new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${env.NEXT_PUBLIC_BASE_URL}/api/auth/callback`,
      grant_type: "authorization_code",
    });

    // Exchange code for tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    const tokens = await tokenRes.json();

    // Handle possible error
    if (!tokenRes.ok) {
      console.error("Google token exchange failed:", tokens);
      return NextResponse.redirect(
        new URL("/login?error=token_exchange_failed", req.url)
      );
    }

    // Fetch user profile from Google
    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      }
    );

    if (!profileRes.ok) {
      console.error("Failed to fetch user profile");
      return NextResponse.redirect(
        new URL("/login?error=profile_fetch_failed", req.url)
      );
    }

    const profile = await profileRes.json();

    // Save/update user in database with Google's actual token expiry
    try {
      await upsertUserFromGoogle({
        email: profile.email,
        name: profile.name,
        picture: profile.picture,
        googleId: profile.id,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresIn: tokens.expires_in || 3600, // Use Google's actual value (typically 3600 = 1 hour)
        timezone, // Pass detected timezone
      });
    } catch (dbError) {
      console.error("Failed to save user to database:", dbError);
      // Continue anyway - we still want to set cookies and let user in
    }

    // Calculate expiration date from Google's actual expires_in
    const expiresInMs = (tokens.expires_in || 3600) * 1000; // seconds → milliseconds
    const expiryDate = new Date(Date.now() + expiresInMs);

    // Set cookies
    const cookieStore = await cookies();
    cookieStore.set("google_access_token", tokens.access_token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      path: "/",
      expires: expiryDate, // Cookie expires when token does (~1 hour)
    });

    if (tokens.refresh_token) {
      cookieStore.set("google_refresh_token", tokens.refresh_token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365, // 1 year
      });
    }

    // Redirect to dashboard
    return NextResponse.redirect(new URL("/", req.url));
  } catch (err) {
    console.error("OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/login?error=internal_error", req.url)
    );
  }
}
