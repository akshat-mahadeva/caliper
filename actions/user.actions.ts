// actions/user.actions.ts
"use server";

import { UserProfile } from "@/types/user.type";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { validateOrThrow } from "@/lib/validations";
import { env } from "@/lib/env";
import { encrypt, decrypt } from "@/lib/encryption";
import {
  userProfileSchema,
  userIdSchema,
  emailSchema,
  updateTimezoneSchema,
  updateUserProfileSchema,
} from "@/lib/validations";
import { initializeDefaultWorkingHours } from "@/actions/availability.actions";
import { normalizeTimezone, getDefaultTimezone } from "@/lib/timezone-validation";

// ============================================
// TOKEN MANAGEMENT
// ============================================

/**
 * Refresh the access token using the refresh token
 */
async function refreshAccessToken(refreshToken: string) {
  try {
    const body = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    });

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });

    if (!response.ok) {
      console.error("Failed to refresh token:", await response.text());
      return null;
    }

    const tokens = await response.json();
    return {
      accessToken: tokens.access_token,
      expiresIn: tokens.expires_in,
    };
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
}

/** helper: read access token from cookie and validate/refresh if needed */
export async function getAccessToken() {
  const cookieStore = await cookies();
  let token = cookieStore.get("google_access_token")?.value;

  if (!token) {
    console.error("No access token in cookies");
    redirect("/login");
  }

  // Try to get the current user to check token expiry
  try {
    const profile = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    // If token is valid, check expiry from database
    if (profile.ok) {
      const userData = await profile.json();
      const user = await prisma.user.findUnique({
        where: { email: userData.email },
        select: { tokenExpiry: true, refreshToken: true, email: true, isBetaUser: true },
      });

      // check for beta user
      const isBetaUser = user?.isBetaUser;
      if (!isBetaUser) {
        redirect("/login");
      }

      // Check if token is about to expire (within 5 minutes)
      if (
        user?.tokenExpiry &&
        user.tokenExpiry < new Date(Date.now() + 5 * 60 * 1000)
      ) {
        if (user.refreshToken) {
          // Decrypt refresh token before using
          const decryptedRefreshToken = decrypt(user.refreshToken);
          const refreshed = await refreshAccessToken(decryptedRefreshToken);

          if (refreshed) {
            // Update database with encrypted token
            const expiryDate = new Date(
              Date.now() + refreshed.expiresIn * 1000
            );
            await prisma.user.update({
              where: { email: user.email },
              data: {
                accessToken: encrypt(refreshed.accessToken),
                tokenExpiry: expiryDate,
              },
            });

            // Return refreshed token (cookie will be updated on next auth callback)
            token = refreshed.accessToken;
          } else {
            redirect("/login");
          }
        }
      }

      return token;
    }

    // Token is invalid (401), try to refresh
    const refreshToken = cookieStore.get("google_refresh_token")?.value;

    if (!refreshToken) {
      redirect("/login");
    }

    const refreshed = await refreshAccessToken(refreshToken);

    if (!refreshed) {
      redirect("/login");
    }

    // Update database - find user by refresh token or existing access token
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ refreshToken: refreshToken }, { accessToken: token }],
      },
    });

    if (user) {
      const expiryDate = new Date(Date.now() + refreshed.expiresIn * 1000);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          accessToken: encrypt(refreshed.accessToken),
          tokenExpiry: expiryDate,
        },
      });
    }

    // Return refreshed token (cookie will be updated on next auth callback)
    return refreshed.accessToken;
  } catch (error) {
    console.error("Error validating/refreshing token:", error);
    redirect("/login");
  }
}

/** helper: fetch profile for organizer email */
export async function getProfileFromToken(): Promise<UserProfile> {
  const accessToken = await getAccessToken();
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) {
    console.error("Failed to fetch profile:", await res.text());
    redirect("/login");
  }
  return res.json(); // contains .email, .name, .picture
}

// ============================================
// USER DATABASE OPERATIONS
// ============================================

/**
 * Create or update user in database after Google OAuth
 * This is called during the auth callback
 */
export async function upsertUserFromGoogle(data: unknown) {
  const validated = validateOrThrow(userProfileSchema, data);

  const {
    email,
    name,
    picture,
    googleId,
    accessToken,
    refreshToken,
    expiresIn,
    timezone,
  } = validated;

  // Calculate token expiry if provided
  const tokenExpiry = expiresIn
    ? new Date(Date.now() + expiresIn * 1000)
    : undefined;

  // Encrypt tokens before storing
  const encryptedAccessToken = accessToken ? encrypt(accessToken) : undefined;
  const encryptedRefreshToken = refreshToken
    ? encrypt(refreshToken)
    : undefined;

  // Check if user exists and get their current timezone
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, timezone: true },
  });

  const isNewUser = !existingUser;

  // Normalize and validate timezone
  const normalizedTimezone = normalizeTimezone(timezone);

  // Determine timezone to use:
  // - For new users: use detected timezone or UTC
  // - For existing users: only update if current timezone is UTC (default) and we detected a valid timezone
  //   This allows fixing timezone if detection failed on first signup
  let timezoneToSet: string | undefined;
  if (isNewUser) {
    // New user: use detected timezone or UTC
    timezoneToSet = normalizedTimezone || getDefaultTimezone();
  } else {
    // Existing user: only update if current timezone is UTC and we have a valid detected timezone
    const currentTimezone = existingUser?.timezone || getDefaultTimezone();
    if (currentTimezone === getDefaultTimezone() && normalizedTimezone) {
      // User has UTC (default) and we detected a valid timezone - update it
      timezoneToSet = normalizedTimezone;
    }
    // Otherwise, don't update timezone (preserves user's manually set timezone)
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: name || undefined,
      image: picture || undefined,
      googleId: googleId || undefined,
      accessToken: encryptedAccessToken,
      refreshToken: encryptedRefreshToken,
      tokenExpiry: tokenExpiry || undefined,
      // Only update timezone if we determined it should be updated
      ...(timezoneToSet !== undefined ? { timezone: timezoneToSet } : {}),
      lastLoginAt: new Date(),
      updatedAt: new Date(),
    },
    create: {
      email,
      name: name || null,
      image: picture || null,
      googleId: googleId || null,
      accessToken: encryptedAccessToken || null,
      refreshToken: encryptedRefreshToken || null,
      tokenExpiry: tokenExpiry || null,
      timezone: timezoneToSet || getDefaultTimezone(),
      lastLoginAt: new Date(),
    },
  });

  // Initialize default working hours for new users
  if (isNewUser) {
    try {
      await initializeDefaultWorkingHours(user.id);
    } catch (error) {
      console.error("[USER] Failed to initialize working hours:", error);
      // Don't fail the entire login if this fails
    }
  }

  return user;
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: unknown) {
  const validatedEmail = validateOrThrow(emailSchema, email);
  return await prisma.user.findUnique({
    where: { email: validatedEmail },
  });
}

/**
 * Get user by ID
 */
export async function getUserById(id: unknown) {
  const validatedId = validateOrThrow(userIdSchema, id);
  return await prisma.user.findUnique({
    where: { id: validatedId },
  });
}

/**
 * Get current authenticated user from token
 */
export async function getCurrentUser() {
  try {
    const profile = await getProfileFromToken();
    const user = await getUserByEmail(profile.email);
    return user;
  } catch (error) {
    console.error("Failed to get current user:", error);
    return null;
  }
}

/**
 * Update user timezone
 */
export async function updateUserTimezone(input: unknown) {
  const { userId, timezone } = validateOrThrow(updateTimezoneSchema, input);
  return await prisma.user.update({
    where: { id: userId },
    data: { timezone },
  });
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId: unknown, data: unknown) {
  const validatedId = validateOrThrow(userIdSchema, userId);
  const validated = validateOrThrow(updateUserProfileSchema, data);
  return await prisma.user.update({
    where: { id: validatedId },
    data: {
      ...validated,
      updatedAt: new Date(),
    },
  });
}
