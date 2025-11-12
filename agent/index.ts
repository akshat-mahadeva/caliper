import { tools } from "@/tools";
import { groq } from "@ai-sdk/groq";
import { stepCountIs, ToolLoopAgent } from "ai";

export const productivityAgent = new ToolLoopAgent({
  model: groq("moonshotai/kimi-k2-instruct"),
  instructions:
    "You are a productivity assistant that helps users manage their calendar and email efficiently.",
  tools: tools,
  stopWhen: stepCountIs(10),
});
