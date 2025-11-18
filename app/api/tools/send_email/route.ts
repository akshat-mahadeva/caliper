// app/api/tools/send_email/route.ts

import { NextResponse } from "next/server";
import { sendEmail } from "@/actions/google-email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await sendEmail(body);

    return NextResponse.json({ success: true, result });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
