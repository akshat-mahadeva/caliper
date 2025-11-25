"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const handleGoogleLogin = () => {
    // Detect browser timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    router.push(`/api/auth/google?timezone=${encodeURIComponent(timezone)}`);
  };
  return (
    <div className="h-dvh flex flex-col p-5 items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Connect your google account to continue.
          </CardDescription>
        </CardHeader>
        <CardFooter className="flex-col gap-2">
          <Button
            variant="secondary"
            className="w-full"
            onClick={handleGoogleLogin}
          >
            <Image
              src={"/logos/google-icon.svg"}
              height={20}
              width={20}
              alt="Google Logo"
              className="mr-2"
            />
            Continue with Google
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
