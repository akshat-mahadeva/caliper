import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import Image from "next/image";
import React from "react";

const page = () => {
  const AppsList = [
    {
      name: "Google Calendar",
      icon: "/logos/google-calendar.svg",
      connected: true,
    },
    { name: "Google Gmail", icon: "/logos/gmail-icon.svg", connected: true },
  ];
  return (
    <div className="max-w-6xl mx-auto w-full overflow-y-auto p-5">
      <h1 className="text-2xl font-semibold mb-4">Connected Apps</h1>
      <div className="space-y-4">
        {AppsList.map((app) => (
          <Card key={app.name}>
            <CardHeader className="flex md:flex-row items-center gap-2 justify-between">
              <div className="flex items-center gap-3">
                <Image src={app.icon} width={24} height={24} alt={app.name} />
                <span className="font-medium">{app.name}</span>
              </div>
              <Badge variant={app.connected ? "default" : "secondary"}>
                {app.connected ? "Connected" : "Not Connected"}
              </Badge>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default page;
