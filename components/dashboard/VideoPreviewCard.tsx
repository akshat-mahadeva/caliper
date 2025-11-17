"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "../ui/card";

import type { VideoPlaceholder } from "@/lib/dummy/dummy-graph-data";
import { Badge } from "../ui/badge";

type Props = {
  video: VideoPlaceholder;
};

export default function VideoPreviewCard({ video }: Props) {
  return (
    <Card className="flex flex-col sm:flex-row items-center gap-4 p-4">
      <div className="w-full sm:w-40 h-24 bg-accent/20 rounded-md flex items-center justify-center relative">
        <div className="w-12 h-12 bg-primary hover:bg-primary/80 text-primary-foreground rounded-full flex items-center justify-center">
          <Play className="w-5 h-5" />
        </div>
      </div>

      <div className="flex-1">
        <CardHeader className="p-0">
          <CardTitle className="text-base">{video.title}</CardTitle>
          <CardDescription className="text-sm">
            {video.description}
          </CardDescription>
        </CardHeader>

        <div className="mt-2 flex gap-2">
          {video.tags.map((t) => (
            <Badge key={t} variant="secondary">
              {t}
            </Badge>
          ))}
        </div>
      </div>
    </Card>
  );
}
