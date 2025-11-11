// app/api/auth/me/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("google_access_token");

  if (!token) return NextResponse.json({ loggedIn: false });

  try {
    // Fetch user profile from Google
    const res = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: {
        Authorization: `Bearer ${token.value}`,
      },
    });

    if (!res.ok) {
      console.error("Failed to fetch user info:", await res.text());
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const data = await res.json();

    // Return basic profile info
    return NextResponse.json({
      name: data.name,
      email: data.email,
      picture: data.picture,
    });
  } catch (err) {
    console.error("Error fetching user:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
