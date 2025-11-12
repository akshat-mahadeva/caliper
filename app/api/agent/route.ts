// app/api/agent/route.ts
import { createAgentUIStreamResponse } from "ai";
import { productivityAgentWithCustomInstructions } from "@/agent";
import { getAccessToken, getProfileFromToken } from "@/actions/user.actions";

export async function POST(request: Request) {
  const { messages } = await request.json();
  const accessToken = await getAccessToken();

  if (!accessToken) {
    return new Response("Unauthorized", { status: 401 });
  }

  const profile = await getProfileFromToken();
  // todays date-time
  const now = new Date().toISOString();

  const instructions = `
You are a productivity assistant that helps users manage their calendar and email efficiently. 
The user is authenticated with the following access token for accessing their Google Calendar and Gmail data: 
${profile?.name} <${profile?.email}>. Use this token to perform actions on behalf of the user.
Today's date and time is: ${now}.
  `;

  return createAgentUIStreamResponse({
    agent: productivityAgentWithCustomInstructions(instructions),
    messages,
  });
}
