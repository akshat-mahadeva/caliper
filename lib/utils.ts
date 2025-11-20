import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getPersonalizedGreeting = ({
  campaignType,
  userTime,
}: {
  campaignType: string;
  userTime: Date;
}) => {
  const hour = new Date(userTime).getHours();
  let timeGreeting = "Hello";

  if (hour < 12) timeGreeting = "Good morning";
  else if (hour < 17) timeGreeting = "Good afternoon";
  else timeGreeting = "Good evening";
  const campaignGreetings: Record<string, string> = {
    "summer-sale": `${timeGreeting}! Ready to dive into our Summer Sale?`,
    "product-demo": `${timeGreeting}! Let's explore what our product can do for you!`,
    consultation: `${timeGreeting}! I'm excited to discuss your business goals.`,
  };
  return (
    campaignGreetings[campaignType] ||
    `${timeGreeting}! How can I help you today?`
  );
};
