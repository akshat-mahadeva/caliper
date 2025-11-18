"use server";

import ConversationAgent from "@/components/conversation";
import { Suspense } from "react";

export default async function Page() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <ConversationAgent />
    </Suspense>
  );
}
