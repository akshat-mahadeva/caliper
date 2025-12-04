import { getCampaignByPublicId } from "@/actions/public.actions";
import { PublicCampaignPage } from "@/components/public-campaign/PublicCampaignPage";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getConversationMessagesBySession } from "@/actions/conversation.actions";
import { UIMessage } from "ai";

interface PageProps {
  params: Promise<{ publicId: string }>;
}

export default async function CampaignPage({ params }: PageProps) {
  const { publicId } = await params;

  // Fetch campaign data on server
  const campaign = await getCampaignByPublicId(publicId);

  if (!campaign) {
    notFound();
  }

  // Read sessionId from cookie server-side using Next.js cookies API
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(`session-${publicId}`);
  const sessionId = sessionCookie?.value || null;

  // Load messages if sessionId exists
  let initialMessages: UIMessage[] = [];
  if (sessionId) {
    try {
      const storedMessages = await getConversationMessagesBySession(sessionId);
      initialMessages = storedMessages.map((msg, index) => ({
        id: `msg-${sessionId}-${index}`,
        role: msg.role,
        parts: [{ type: "text", text: msg.content }],
      }));
    } catch (error) {
      console.error("Error loading messages:", error);
      // Continue with empty messages if load fails
    }
  }

  return (
    <PublicCampaignPage campaign={campaign} initialMessages={initialMessages} />
  );
}
