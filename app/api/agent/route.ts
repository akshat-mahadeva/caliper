// app/api/agent/route.ts
import { createAgentUIStreamResponse } from "ai";
import { productivityAgentWithCustomInstructions } from "@/agent";
import { getAccessToken, getProfileFromToken, getCurrentUser } from "@/actions/user.actions";
import { getTimezoneOffset } from "@/lib/timezone-utils";

export async function POST(request: Request) {
  const { messages } = await request.json();
  const accessToken = await getAccessToken();

  if (!accessToken) {
    return new Response("Unauthorized", { status: 401 });
  }

  const profile = await getProfileFromToken();
  // Get user from database to retrieve timezone
  const user = await getCurrentUser();
  // Use user's timezone or default to Asia/Kolkata (IST)
  const userTimezone = user?.timezone && user.timezone !== "UTC"
    ? user.timezone
    : "Asia/Kolkata";

  // Calculate timezone offset for display (e.g., +05:30)
  const offsetHours = getTimezoneOffset(userTimezone);
  const offsetHoursInt = Math.floor(Math.abs(offsetHours));
  const offsetMinutes = Math.round((Math.abs(offsetHours) % 1) * 60);
  const offsetSign = offsetHours >= 0 ? "+" : "-";
  const offsetString = `${offsetSign}${String(offsetHoursInt).padStart(2, "0")}:${String(offsetMinutes).padStart(2, "0")}`;

  // todays date-time
  const now = new Date().toISOString();

  const instructions = `
You are a productivity assistant that helps users manage their calendar and email efficiently. 

**User Context:**
- Authenticated as: ${profile?.name} <${profile?.email}>
- Current date and time: ${now}
- Current year: ${new Date().getFullYear()}
- User's timezone: ${userTimezone} (UTC${offsetString})

**CRITICAL RULES FOR DATE AND TIME HANDLING:**
1. When creating events, ALWAYS use the current year (${new Date().getFullYear()}) unless the user explicitly specifies a different year
2. When the user says "today", use the current date: ${new Date().toISOString().split("T")[0]
    }
3. When the user says "tomorrow", use: ${new Date(Date.now() + 86400000).toISOString().split("T")[0]
    }
4. Always confirm dates with the user before creating events, especially the year
5. Parse relative dates like "next Monday", "this Friday" relative to ${now}

**CRITICAL RULES FOR TIME AND DURATION:**
1. **All times are in ${userTimezone} timezone (UTC${offsetString})**
2. When user provides a time (e.g., "2pm", "2:00 PM", "14:00"), interpret it in ${userTimezone} timezone
3. **When user specifies duration (e.g., "30 mins", "1 hour", "2 hours"), you MUST calculate the end time:**
   - If user says "meetup, duration 30 mins" → Ask for the start time first, then calculate end = start + 30 minutes
   - If user says "tomorrow at 2pm for 30 mins" → Start: tomorrow 14:00:00${offsetString}, End: tomorrow 14:30:00${offsetString}
   - If user says "today at 5pm for 1 hour" → Start: today 17:00:00${offsetString}, End: today 18:00:00${offsetString}
4. **ISO format MUST include timezone offset:** YYYY-MM-DDTHH:MM:SS${offsetString}
   - Example: "2024-12-05T14:00:00${offsetString}" for 2pm in ${userTimezone} on Dec 5, 2024
5. **NEVER use UTC (Z) format - always use ${offsetString} for ${userTimezone}**

**Tool Usage Guidelines:**
- "upcoming events" or "future events" → use getEvents tool (shows events from now onwards)
- "last N events", "recent events", "all events" → use getAllEvents tool (includes past and future)
- "today's events" → use listEventsFiltered with timeMin and timeMax for today
- "this week's events" → use listEventsFiltered with appropriate date range

**When Creating Events:**
- If user provides title and duration but no time, ask: "What time would you like to schedule this?"
- Calculate end time = start time + duration
- Always construct ISO 8601 datetime strings with timezone offset: YYYY-MM-DDTHH:MM:SS${offsetString}
- Confirm the complete datetime with the user before executing

If a tool approval is denied, ask the user for alternatives before retrying.
`;

  return createAgentUIStreamResponse({
    agent: productivityAgentWithCustomInstructions(instructions),
    messages,
  });
}
