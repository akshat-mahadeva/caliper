"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();

  const handleGoogleLogin = () => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    router.push(`/api/auth/google?timezone=${encodeURIComponent(timezone)}`);
  };

  return (
    <div className="h-dvh flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        <Card className="border">
          <CardHeader>
            <Image
              src="/logos/risinloop_logo.svg"
              height={50}
              width={50}
              alt="RisinLoop Logo"
              className="mb-1"
            />



            <CardTitle className="text-xl font-semibold mt-2 flex items-center">
              Login to RisinLoop
              <Badge className="rounded-full px-3 py-1 ml-2 text-xs">
                Beta Only
              </Badge>
            </CardTitle>

            <CardDescription>
              Sign in with Google to access your dashboard.
            </CardDescription>
          </CardHeader>


          <CardFooter className="flex-col gap-3 pb-6 px-6">
            <Button
              variant="secondary"
              className="w-full flex items-center justify-center gap-2 mb-4"
              onClick={handleGoogleLogin}
            >
              <Image
                src="/logos/google-icon.svg"
                alt="Google Logo"
                height={20}
                width={20}
              />
              Continue with Google
            </Button>

            <CardDescription className=" text-left">
              By continuing, you agree to our Terms & Privacy.

              visit site <Link href="https://risinloop.com" target="_blank">
                <Button variant="link" className="p-0">here</Button>
              </Link>
            </CardDescription>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
