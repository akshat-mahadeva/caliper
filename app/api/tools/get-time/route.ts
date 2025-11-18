// app/api/tools/get-time/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  const now = new Date();

  return NextResponse.json({
    current_time: now.toISOString(),
    formatted_time: now.toLocaleString(),
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    day_of_week: now.toLocaleDateString("en-US", { weekday: "long" }),
    date: now.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  });
}
