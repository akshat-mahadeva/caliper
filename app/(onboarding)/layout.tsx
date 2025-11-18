import { getAccessToken } from "@/actions/user.actions";
import { redirect } from "next/navigation";
import React from "react";

const layout = async ({ children }: { children: React.ReactNode }) => {
  const token = await getAccessToken();

  if (!token) {
    return redirect("/login");
  }
  return <>{children}</>;
};

export default layout;
