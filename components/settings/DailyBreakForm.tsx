"use client";

import { useState } from "react";
import { useBreakSettings } from "@/hooks/use-break-settings";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function DailyBreakForm() {
  const {
    data: breakSettings,
    isLoading,
    updateBreakSettings,
  } = useBreakSettings();

  const [enabled, setEnabled] = useState(breakSettings?.breakEnabled ?? true);
  const [startTime, setStartTime] = useState(
    breakSettings?.breakStartTime ?? "13:00"
  );
  const [endTime, setEndTime] = useState(
    breakSettings?.breakEndTime ?? "14:00"
  );
  const [isSaving, setIsSaving] = useState(false);

  // Update state when data loads
  if (!isLoading && breakSettings && !isSaving) {
    if (enabled !== breakSettings.breakEnabled)
      setEnabled(breakSettings.breakEnabled);
    if (startTime !== breakSettings.breakStartTime)
      setStartTime(breakSettings.breakStartTime);
    if (endTime !== breakSettings.breakEndTime)
      setEndTime(breakSettings.breakEndTime);
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateBreakSettings({
        breakEnabled: enabled,
        breakStartTime: startTime,
        breakEndTime: endTime,
      });
      toast.success("Daily break settings updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update break settings"
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Break</CardTitle>
        <CardDescription>
          Set a break time during your work days (like lunch). This blocks out
          time automatically on all enabled working days.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="break-enabled">Enable Daily Break</Label>
            <p className="text-sm text-muted-foreground">
              Automatically block time for breaks on working days
            </p>
          </div>
          <Switch
            id="break-enabled"
            checked={enabled}
            onCheckedChange={setEnabled}
          />
        </div>

        {/* Break Time Settings */}
        {enabled && (
          <div className="space-y-4 pt-4 border-t">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="break-start">Start Time</Label>
                <Input
                  id="break-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className=" appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="break-end">End Time</Label>
                <Input
                  id="break-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className=" appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Default: 1:00 PM - 2:00 PM
            </p>
          </div>
        )}

        {/* Save Button */}
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="w-full sm:w-auto"
        >
          {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </CardContent>
    </Card>
  );
}
