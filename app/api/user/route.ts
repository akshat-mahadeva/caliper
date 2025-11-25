import { NextResponse } from "next/server";
import { getCurrentUser, updateUserProfile } from "@/actions/user.actions";

/**
 * PATCH /api/user - Update current user's profile
 */
export async function PATCH(req: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    // Update user profile
    const updatedUser = await updateUserProfile(currentUser.id, body);

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        timezone: updatedUser.timezone,
        image: updatedUser.image,
      },
    });
  } catch (error) {
    console.error("Error updating user profile:", error);

    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
