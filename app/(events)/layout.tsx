// app/events/layout.tsx (server component)
import { getAccessToken, getProfileFromToken } from "@/actions/google-calendar";
import Navbar from "@/components/navbar";
import React from "react";

const EventsLayout = async ({ children }: { children: React.ReactNode }) => {
  // ensure token exists (your existing helper)
  const token = await getAccessToken();
  if (!token) {
    // redirect to login page from parent page or simply render children if you prefer server redirect
    // but layout cannot redirect directly, so we'll let individual pages redirect.
  }

  // Optionally fetch user profile for navbar (light-weight)
  let user = null;
  try {
    user = await getProfileFromToken(); // implement below helper in actions/google-calendar
  } catch {
    user = null;
  }

  return (
    <div className="min-h-screen flex flex-col ">
      <Navbar user={user} />
      <main className="flex-1 py-8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
};

export default EventsLayout;
