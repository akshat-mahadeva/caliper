import OnboardingPage from "@/components/onboarding/OnboardingPage";
import React from "react";

const page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  return <OnboardingPage id={id} />;
};

export default page;
