"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default function UserDialog({
  open,
  setOpen,
  user,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  user?: { name?: string; email?: string; picture?: string };
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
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
