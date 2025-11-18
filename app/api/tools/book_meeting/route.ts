// app/api/tools/book_meeting/route.ts
import { NextResponse } from "next/server";
import { createEvent } from "@/actions/google-calendar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await createEvent(body);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error });
    }

    return NextResponse.json({ success: true, event: result.event });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
