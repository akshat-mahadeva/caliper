"use client";

import React from "react";
import ListCampaignsComponent from "./ListCampaignsComponent";

export default function CampaignDashboard() {
  return (
    <div className="space-y-4 p-5 max-w-7xl mx-auto w-full">
      <ListCampaignsComponent />
    </div>
  );
}
