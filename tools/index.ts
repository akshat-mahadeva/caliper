// @/tools/index.ts

import { calendarTools } from "./calender.tools";
import { gmailTools } from "./gmail.tools";

// Merge and export all available tools for ai-sdk v6 registration
export const tools = {
  ...calendarTools,
  ...gmailTools,
};
