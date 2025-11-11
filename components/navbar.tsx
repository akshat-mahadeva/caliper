"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import UserDialog from "./UserDialog";
import { Button } from "@/components/ui/button";

export default function Navbar({
  user,
}: {
  user?: { name?: string; email?: string; picture?: string };
}) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="w-full border-b">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-linear-to-br from-indigo-500 to-pink-500 flex items-center justify-center text-white font-bold">
                A
              </div>
              <span className="font-semibold text-lg">CalendarApp</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/events" className="hidden sm:inline text-sm">
              Events
            </Link>

            {user ? (
              <>
                <button
                  onClick={() => setOpen(true)}
                  aria-label="Open profile"
                  className="flex items-center gap-2 rounded px-2 py-1 hover:bg-gray-100"
                >
                  <Image
                    src={user.picture || "/default-avatar.png"}
                    width={36}
                    height={36}
                    alt={user.name || "User"}
                    className="rounded-full"
                  />
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-sm font-medium leading-none">
                      {user.name}
                    </span>
                    <span className="text-xs text-muted-foreground leading-none">
                      {user.email}
                    </span>
                  </div>
                </button>

                <UserDialog open={open} setOpen={setOpen} user={user} />
              </>
            ) : (
              <Link href="/login">
                <Button variant="default">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
