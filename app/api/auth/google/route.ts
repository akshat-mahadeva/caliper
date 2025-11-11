// app/api/auth/google/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  const client_id = process.env.GOOGLE_CLIENT_ID!;
  const redirect_uri = `${process.env.NEXT_PUBLIC_BASE_URL}/api/auth/callback`;
  const scope = [
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/userinfo.email",
    "https://www.googleapis.com/auth/userinfo.profile",
  ].join(" ");

  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${client_id}&redirect_uri=${redirect_uri}&response_type=code&scope=${scope}&access_type=offline&prompt=consent`;

  return NextResponse.redirect(url);
}
