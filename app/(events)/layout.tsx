import { getAccessToken } from "@/actions/user.actions";
import Navbar from "@/components/navbar";
import AppSidebar from "@/components/sidebar/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { redirect } from "next/navigation";
import React from "react";

const EventsLayout = async ({ children }: { children: React.ReactNode }) => {
  const token = await getAccessToken();

  if (!token) {
    return redirect("/login");
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className=" h-dvh w-full flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col w-full overflow-hidden">
          {children}
        </div>
      </main>
    </SidebarProvider>
  );
};

export default EventsLayout;
