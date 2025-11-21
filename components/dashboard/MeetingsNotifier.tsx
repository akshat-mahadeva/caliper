"use client";
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Calendar, Clock, Video, User, Loader2 } from "lucide-react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { useUpcomingMeetings } from "@/hooks/use-analytics";
import { useUser } from "@/hooks/use-user";

const MeetingsNotifier = () => {
  const { user: currentUser } = useUser();
  const { data: meetings = [], isLoading } = useUpcomingMeetings(
    currentUser?.id,
    7
  );

  // Get top 3 upcoming meetings
  const upcomingMeetings = meetings.slice(0, 3);

  const getTimeIndicator = (startTime: Date) => {
    const now = new Date();
    const start = new Date(startTime);
    const diffMs = start.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 0)
      return { text: "Started", variant: "destructive" as const, urgent: true };
    if (diffMins < 15)
      return {
        text: `in ${diffMins} mins`,
        variant: "destructive" as const,
        urgent: true,
      };
    if (diffMins < 60)
      return {
        text: `in ${diffMins} mins`,
        variant: "default" as const,
        urgent: true,
      };
    if (diffHours < 24)
      return {
        text: `in ${diffHours}h`,
        variant: "secondary" as const,
        urgent: false,
      };
    if (diffDays === 1)
      return { text: "Tomorrow", variant: "outline" as const, urgent: false };
    return {
      text: `in ${diffDays} days`,
      variant: "outline" as const,
      urgent: false,
    };
  };

  const formatMeetingTime = (startTime: Date, endTime: Date) => {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const timeFormatter = new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    const dateFormatter = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
    });

    return `${dateFormatter.format(start)} • ${timeFormatter.format(
      start
    )} - ${timeFormatter.format(end)}`;
  };

  const handleJoinMeeting = (googleEventId: string | null) => {
    if (googleEventId) {
      // Construct Google Calendar event link
      window.open(
        `https://calendar.google.com/calendar/event?eid=${googleEventId}`,
        "_blank"
      );
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-l-4 border-l-muted">
            <CardContent className="py-8 flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (upcomingMeetings.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Calendar />
          </EmptyMedia>
          <EmptyTitle>No Upcoming Meetings</EmptyTitle>
          <EmptyDescription>
            Your scheduled meetings will appear here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {upcomingMeetings.map((meeting) => {
        const timeIndicator = getTimeIndicator(meeting.startTime);

        return (
          <Card
            key={meeting.id}
            className={`border-l-4 transition-all hover:shadow-md ${
              timeIndicator.urgent
                ? "border-l-destructive bg-destructive/5"
                : "border-l-primary"
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-sm font-medium line-clamp-1">
                    {meeting.campaign.name}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    {meeting.lead?.name || "Guest"}
                  </p>
                </div>
                <Badge variant={timeIndicator.variant} className="shrink-0">
                  {timeIndicator.text}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {formatMeetingTime(meeting.startTime, meeting.endTime)}
                  </span>
                </div>
                {meeting.lead?.email && (
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5" />
                    <span className="truncate">{meeting.lead.email}</span>
                  </div>
                )}
              </div>

              <Button
                className="w-full"
                size="sm"
                onClick={() => handleJoinMeeting(meeting.googleEventId)}
              >
                <Video className="h-4 w-4 mr-2" />
                Join Meeting
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default MeetingsNotifier;
