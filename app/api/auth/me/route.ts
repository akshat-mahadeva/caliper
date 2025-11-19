// app/api/auth/me/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/user.actions";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("google_access_token");

  if (!token) return NextResponse.json({ loggedIn: false });

  try {
    // Get user from database (includes Google profile info)
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Return user info from database
    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      picture: user.image,
      timezone: user.timezone,
      lastLoginAt: user.lastLoginAt,
    });
  } catch (err) {
    console.error("Error fetching user:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
