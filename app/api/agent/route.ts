// app/api/agent/route.ts
import { createAgentUIStreamResponse } from "ai";
import { productivityAgent } from "@/agent";

export async function POST(request: Request) {
  const { messages } = await request.json();

  return createAgentUIStreamResponse({
    agent: productivityAgent,
    messages,
  });
}
