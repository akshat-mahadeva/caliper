// actions/user.actions.ts
"use server";

import { UserProfile } from "@/types/user.type";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

// ============================================
// TOKEN MANAGEMENT
// ============================================

/** helper: read access token from cookie */
export async function getAccessToken() {
  const cookieStore = await cookies();
  const token = cookieStore.get("google_access_token")?.value;
  if (!token) return redirect("/login");
  return token;
}

/** helper: fetch profile for organizer email */
export async function getProfileFromToken(): Promise<UserProfile> {
  const accessToken = await getAccessToken();
  const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch profile");
  return res.json(); // contains .email, .name, .picture
}

// ============================================
// USER DATABASE OPERATIONS
// ============================================

/**
 * Create or update user in database after Google OAuth
 * This is called during the auth callback
 */
export async function upsertUserFromGoogle(data: {
  email: string;
  name?: string;
  picture?: string;
  googleId?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
}) {
  const {
    email,
    name,
    picture,
    googleId,
    accessToken,
    refreshToken,
    expiresIn,
  } = data;

  // Calculate token expiry if provided
  const tokenExpiry = expiresIn
    ? new Date(Date.now() + expiresIn * 1000)
    : undefined;

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: name || undefined,
      image: picture || undefined,
      googleId: googleId || undefined,
      accessToken: accessToken || undefined,
      refreshToken: refreshToken || undefined,
      tokenExpiry: tokenExpiry || undefined,
      lastLoginAt: new Date(),
      updatedAt: new Date(),
    },
    create: {
      email,
      name: name || null,
      image: picture || null,
      googleId: googleId || null,
      accessToken: accessToken || null,
      refreshToken: refreshToken || null,
      tokenExpiry: tokenExpiry || null,
      lastLoginAt: new Date(),
    },
  });

  return user;
}

/**
 * Get user by email
 */
export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: { email },
  });
}

/**
 * Get user by ID
 */
export async function getUserById(id: string) {
  return await prisma.user.findUnique({
    where: { id },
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
export async function updateUserTimezone(userId: string, timezone: string) {
  return await prisma.user.update({
    where: { id: userId },
    data: { timezone },
  });
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  data: {
    name?: string;
    timezone?: string;
  }
) {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      ...data,
      updatedAt: new Date(),
    },
  });
}
