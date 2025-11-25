// app/api/auth/google/route.ts
import { NextResponse } from "next/server";
import { GOOGLE_SCOPES } from "@/lib/google";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const timezone = searchParams.get("timezone");

  const client_id = process.env.GOOGLE_CLIENT_ID!;
  const redirect_uri = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/callback`;

  const scope = GOOGLE_SCOPES.join(" ");

  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", client_id);
  authUrl.searchParams.set("redirect_uri", redirect_uri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", scope);
  authUrl.searchParams.set("access_type", "offline");
  authUrl.searchParams.set("prompt", "consent");

  // Pass timezone through OAuth state parameter
  if (timezone) {
    authUrl.searchParams.set("state", JSON.stringify({ timezone }));
  }

  return NextResponse.redirect(authUrl.toString());
}
