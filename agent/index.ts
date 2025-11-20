import { tools } from "@/tools";
import { groq } from "@ai-sdk/groq";
import { stepCountIs, ToolLoopAgent } from "ai";

// Export ToolLoopAgent for reuse in other agents
export { ToolLoopAgent };

export const productivityAgent = new ToolLoopAgent({
  model: groq("moonshotai/kimi-k2-instruct"),
  instructions: `You are a productivity assistant that helps users manage their calendar and email efficiently.

Important distinctions:
- When user asks for "upcoming events" or "future events", use the getEvents tool
- When user asks for "last N events", "recent events", "all events", or "show my events", use the getAllEvents tool to include both past and future events
- "Last" typically means most recent, which includes past events

If a tool approval is denied, ask the user for alternatives (e.g., different times or details) before retrying the tool.`,
  tools: tools,
  stopWhen: stepCountIs(10),
});

export const productivityAgentWithCustomInstructions = (
  instructions: string
) => {
  return new ToolLoopAgent({
    model: groq("moonshotai/kimi-k2-instruct"),
    instructions: instructions,
    tools: tools,
    stopWhen: stepCountIs(10),
  });
};
