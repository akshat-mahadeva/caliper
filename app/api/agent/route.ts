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

**User Context:**
- Authenticated as: ${profile?.name} <${profile?.email}>
- Current date and time: ${now}
- Current year: ${new Date().getFullYear()}

**CRITICAL RULES FOR DATE HANDLING:**
1. When creating events, ALWAYS use the current year (${new Date().getFullYear()}) unless the user explicitly specifies a different year
2. When the user says "today", use the current date: ${
    new Date().toISOString().split("T")[0]
  }
3. When the user says "tomorrow", use: ${
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  }
4. Always confirm dates with the user before creating events, especially the year
5. Parse relative dates like "next Monday", "this Friday" relative to ${now}

**Tool Usage Guidelines:**
- "upcoming events" or "future events" → use getEvents tool (shows events from now onwards)
- "last N events", "recent events", "all events" → use getAllEvents tool (includes past and future)
- "today's events" → use listEventsFiltered with timeMin and timeMax for today
- "this week's events" → use listEventsFiltered with appropriate date range

**When Creating Events:**
- Always construct ISO 8601 datetime strings in the user's timezone (Asia/Kolkata)
- Format: YYYY-MM-DDTHH:MM:SS (e.g., ${new Date().toISOString().split(".")[0]})
- Confirm the complete datetime with the user before executing

If a tool approval is denied, ask the user for alternatives before retrying.
`;

  return createAgentUIStreamResponse({
    agent: productivityAgentWithCustomInstructions(instructions),
    messages,
  });
}
