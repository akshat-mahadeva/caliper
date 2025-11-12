import { tools } from "@/tools";
import { groq } from "@ai-sdk/groq";
import { stepCountIs, ToolLoopAgent } from "ai";

export const productivityAgent = new ToolLoopAgent({
  model: groq("moonshotai/kimi-k2-instruct"),
  instructions:
    "You are a productivity assistant that helps users manage their calendar and email efficiently. If a tool approval is denied, ask the user for alternatives (e.g., different times or details) before retrying the tool.",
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
