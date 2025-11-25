"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { useUser } from "@/hooks/use-user";
import EditProfileForm from "./EditProfileForm";
import { useState } from "react";

export default function UserDialog({ icon }: { icon?: boolean }) {
  const { user, loading } = useUser();
  const [open, setOpen] = useState(false);

  if (loading || !user) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {icon ? (
          <Button variant="ghost" className="p-0 w-8 h-8 rounded-full">
            <Image
              src={user.picture || "/default-avatar.png"}
              width={36}
              height={36}
              alt={user.name || "User"}
              className="rounded-full"
            />
          </Button>
        ) : (
          <button
            aria-label="Open profile"
            className="flex items-center bg-accent/80 gap-2 rounded-xl px-2 py-2 hover:bg-accent/60"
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
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md w-full">
        <DialogHeader>
          <div className="flex items-center gap-4">
            <Image
              src={user?.picture || "/avatar-placeholder.png"}
              width={64}
              height={64}
              className="rounded-full"
              alt="avatar"
            />
            <div>
              <DialogTitle className="text-lg">{user?.name}</DialogTitle>
              <div className="text-sm text-muted-foreground">{user?.email}</div>
            </div>
          </div>
        </DialogHeader>

        <Separator />

        <div className="py-4">
          <h3 className="text-sm font-medium mb-4">Edit Profile</h3>
          <EditProfileForm
            defaultValues={{
              name: user.name || "",
              timezone: user.timezone || "UTC",
            }}
            onSuccess={() => setOpen(false)}
          />
        </div>

        <Separator />

        <div className="mt-4">
          <p className="text-sm text-muted-foreground">
            Signed in with Google. You can sign out below.
          </p>
        </div>

        <DialogFooter className="mt-6 flex gap-2">
          <form action="/api/auth/sign-out" method="POST">
            <Button type="submit" variant="destructive">
              Sign out
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
