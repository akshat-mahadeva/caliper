"use client";

import Link from "next/link";
import UserDialog from "./user/UserDialog";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { SidebarTrigger } from "./ui/sidebar";
import { ModeToggle } from "./ui/mode-toggle";

export default function Navbar() {
  const { user, loading } = useUser();

  return (
    <nav className="w-full border-b p-2">
      <div className=" flex items-center justify-between">
        <SidebarTrigger />

        <div className="flex items-center gap-3">
          <ModeToggle variant={"ghost"} />
          {loading ? null : user ? (
            <>
              <UserDialog icon />
            </>
          ) : (
            <Link href="/login">
              <Button variant="default">Sign In</Button>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
