// actions/user.actions.ts
import { UserProfile } from "@/types/user.type";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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
