// app/api/get-signed-url/route.ts
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${process
        .env.ELEVENLABS_AGENT_ID!}`,
      {
        method: "GET",
        headers: {
          // Requesting a signed url requires your ElevenLabs API key
          // Do NOT expose your API key to the client!
          "xi-api-key": process.env.ELEVENLABS_API_KEY || "",
        },
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: errText }, { status: response.status });
    }

    const data = await response.json();

    return NextResponse.json({
      signedUrl: data.signed_url, // normalize key
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to get signed URL" },
      { status: 500 }
    );
  }
}
