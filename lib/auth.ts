import { cookies } from "next/headers";
import { prisma } from "./db";
import { redirect } from "next/navigation";
import { decrypt } from "./encryption";

/**
 * Get current logged-in user ID
 * Redirects to login if not authenticated
 */
export async function getCurrentUserId(): Promise<string> {
  const cookieStore = await cookies();
  const token = cookieStore.get("google_access_token")?.value;

  if (!token) {
    redirect("/login");
  }

  // Verify token and get user
  try {
    const profile = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!profile.ok) {
      redirect("/login");
    }

    const userData = await profile.json();
    const user = await prisma.user.findUnique({
      where: { email: userData.email },
      select: { id: true },
    });

    if (!user) {
      redirect("/login");
    }

    return user.id;
  } catch (error) {
    console.error("Auth error:", error);
    redirect("/login");
  }
}

/**
 * Check if current user owns a campaign
 * Throws error if unauthorized
 */
export async function requireCampaignOwnership(
  campaignId: string
): Promise<string> {
  const userId = await getCurrentUserId();

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { ownerId: true },
  });

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  if (campaign.ownerId !== userId) {
    throw new Error("Unauthorized: You do not own this campaign");
  }

  return userId;
}

/**
 * Validate campaign exists and return owner info
 * Used in public actions that need owner data but don't require user auth
 */
export async function validateCampaignExists(campaignId: string): Promise<{
  ownerId: string;
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      ownerId: true,
      user: {
        select: {
          accessToken: true,
          refreshToken: true,
        },
      },
    },
  });

  if (!campaign) {
    throw new Error("Campaign not found");
  }

  // Decrypt tokens if they exist
  const accessToken = campaign.user?.accessToken
    ? decrypt(campaign.user.accessToken)
    : null;
  const refreshToken = campaign.user?.refreshToken
    ? decrypt(campaign.user.refreshToken)
    : null;

  return {
    ownerId: campaign.ownerId,
    accessToken,
    refreshToken,
  };
}
