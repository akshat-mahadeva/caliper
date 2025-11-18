// app/api/tools/check_availability/route.ts

import { NextResponse } from "next/server";
import { freeBusy } from "@/actions/google-calendar";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = await freeBusy(body);
    return NextResponse.json({ success: true, result });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: String(err) },
      { status: 500 }
    );
  }
}
