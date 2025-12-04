import { getCampaignByPublicId } from "@/actions/public.actions";
import { PublicCampaignPage } from "@/components/public-campaign/PublicCampaignPage";
import { notFound } from "next/navigation";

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

  return <PublicCampaignPage campaign={campaign} />;
}
