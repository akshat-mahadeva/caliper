"use client";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function User() {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="h-dvh flex items-center justify-center text-muted-foreground">
        Loading your profile...
      </div>
    );
  }

  if (!user) return null; // avoid flicker

  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <Image
        src={user.picture}
        alt={user.name}
        width={64}
        height={64}
        className="rounded-full"
      />
      <h2 className="text-xl font-semibold">{user.name}</h2>
      <p>{user.email}</p>
      <form action="/api/auth/sign-out" method="POST">
        <Button type="submit">Sign Out</Button>
      </form>
    </div>
  );
}
