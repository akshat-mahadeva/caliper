import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Campaign Chat",
  description: "Chat with our AI assistant",
};

export default function PublicCampaignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
