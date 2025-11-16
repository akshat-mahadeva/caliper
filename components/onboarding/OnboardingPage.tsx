import React from "react";
import Chat from "../chat/chat";

const OnboardingPage = ({}: { id: string }) => {
  return (
    <div className=" h-dvh grid grid-cols-2">
      <div className="bg-primary text-primary-foreground flex flex-col gap-5 justify-center p-10">
        <div className="flex flex-col gap-2">
          <h1 className=" font-bold text-4xl">Gemini</h1>
          <p>Welcome to subscribe to Gemini.</p>
        </div>
      </div>

      <Chat />
    </div>
  );
};

export default OnboardingPage;
