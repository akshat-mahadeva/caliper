import { useEmails } from "@/hooks/use-gmail";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../ui/empty";
import { Mail, Sparkles } from "lucide-react";
import { Button } from "../../ui/button";

import Image from "next/image";
import { Avatar, AvatarFallback } from "../../ui/avatar";

const EmailInfo = ({
  onActionClick,
}: {
  onActionClick?: (action: string) => void;
}) => {
  const { data, isLoading, error } = useEmails({
    labelIds: ["INBOX"],
    maxResults: 4,
  });

  const emails = data?.messages ?? [];

  if (isLoading)
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loading emails...
      </div>
    );

  if (error)
    return (
      <div className="p-6 text-center text-sm text-destructive">
        Failed to load emails.
      </div>
    );

  if (!emails.length)
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Mail />
          </EmptyMedia>
          <EmptyTitle>No Emails Found</EmptyTitle>
          <EmptyDescription>
            Your recent emails will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );

  return (
    <Card className=" p-0 gap-1">
      <CardHeader className="flex flex-row items-center gap-2 justify-between w-full p-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <Image
            src="/logos/gmail-icon.svg"
            height={28}
            width={28}
            alt="Gmail Logo"
          />
          Inbox
        </CardTitle>

        <div>
          <Button
            size={"sm"}
            onClick={() =>
              onActionClick?.(
                "Compose an email to John about our meeting next week proposing Monday or Tuesday."
              )
            }
          >
            <Sparkles className="w-4 h-4" />
            Compose
          </Button>
        </div>
      </CardHeader>

      <CardContent className="divide-y divide-border px-3 pb-2 pt-0 mt-0">
        {emails.map((email) => {
          const subject =
            email.payload?.headers?.find((h) => h.name === "Subject")?.value ??
            "(No subject)";
          const from =
            email.payload?.headers?.find((h) => h.name === "From")?.value ??
            "Unknown sender";

          return (
            <div
              key={email.id}
              className="flex items-center gap-2 justify-between p-2 hover:bg-muted/30 transition-colors group"
            >
              <Avatar>
                <AvatarFallback>{from.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <a
                  href={`https://mail.google.com/mail/u/0/#inbox/${email.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-xs hover:text-primary underline-offset-4 hover:underline inline-flex items-center gap-1"
                >
                  {subject.slice(0, 40)} {subject.length > 50 ? "..." : ""}
                </a>
                <div className="text-xs text-muted-foreground">{from}</div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default EmailInfo;
