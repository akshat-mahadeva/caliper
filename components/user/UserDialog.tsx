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
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Settings } from "lucide-react";

export default function UserDialog({ icon }: { icon?: boolean }) {
  const { user, loading } = useUser();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  if (loading || !user) {
    return null;
  }

  const handleEditProfile = () => {
    setOpen(false);
    router.push("/settings");
  };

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

        <div className="py-4 space-y-3">
          <Button
            onClick={handleEditProfile}
            variant="outline"
            className="w-full justify-start"
          >
            <Settings className="h-4 w-4 mr-2" />
            Edit Profile & Settings
          </Button>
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
