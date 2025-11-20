import React from "react";
import SingleCampaignPage from "@/components/campaign/single-campaign/SingleCampaignPage";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <SingleCampaignPage campaignId={id} />;
};

export default page;
