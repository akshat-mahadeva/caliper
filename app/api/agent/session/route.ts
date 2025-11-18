// app/api/agent/session/route.ts
import { NextResponse } from "next/server";

/**
 * Creates an ephemeral Realtime session on OpenAI and returns the session payload
 * to the browser. The browser uses session.client_secret.value as the ephemeral key
 * to authenticate the WebRTC SDP exchange.
 *
 * IMPORTANT:
 * - This route must run on the server (don't expose OPENAI_API_KEY to the browser).
 * - Model can be changed to the realtime model you have access to (eg "gpt-realtime-1" or "gpt-4o-realtime-preview").
 */

export async function GET() {
  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY) {
    return new NextResponse("OPENAI_API_KEY env missing", { status: 500 });
  }

  const body = {
    model: "gpt-realtime-1", // adjust if your org has a different realtime model
    modalities: ["audio", "text"],
    // optional: prefered audio formats, voice, etc.
    // You can also include any agent config here if your account supports it.
  };

  const res = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const txt = await res.text();
    return new NextResponse(`OpenAI session creation failed: ${txt}`, {
      status: 502,
    });
  }

  const json = await res.json();
  // Return the raw session object to the browser (it contains client_secret.value)
  return NextResponse.json(json);
}
