"use client";

import { useState } from "react";
import { useWorkingHours, useSetWorkingHours } from "@/hooks/use-availability";
import { DAY_NAMES } from "@/types/availability.type";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface WorkingHoursFormProps {
  userId: string;
}

export function WorkingHoursForm({ userId }: WorkingHoursFormProps) {
  const { data: workingHours, isLoading } = useWorkingHours(userId);
  const setWorkingHours = useSetWorkingHours();

  // Local state for editing
  const [editedHours, setEditedHours] = useState<
    Record<number, { startTime: string; endTime: string; isEnabled: boolean }>
  >({});

  // Initialize edited hours from fetched data
  const getHoursForDay = (dayOfWeek: number) => {
    const dayData = workingHours?.find((wh) => wh.dayOfWeek === dayOfWeek);
    const editedData = editedHours[dayOfWeek];

    if (editedData) {
      return editedData;
    }

    if (dayData) {
      return {
        startTime: dayData.startTime,
        endTime: dayData.endTime,
        isEnabled: dayData.isEnabled,
      };
    }

    // Default values
    return {
      startTime: "09:00",
      endTime: "18:00",
      isEnabled: [1, 2, 3, 4, 5].includes(dayOfWeek), // Mon-Fri enabled by default
    };
  };

  const handleSaveAll = async () => {
    try {
      // Save all days that have changes
      for (const dayOfWeek in editedHours) {
        const day = parseInt(dayOfWeek);
        const hours = editedHours[day];
        await setWorkingHours.mutateAsync({
          userId,
          input: {
            dayOfWeek: day,
            startTime: hours.startTime,
            endTime: hours.endTime,
            isEnabled: hours.isEnabled,
          },
        });
      }
      // Clear all local edit state after save
      setEditedHours({});
      toast.success("Working hours updated successfully");
    } catch {
      toast.error("Failed to update working hours");
    }
  };

  const handleToggleDay = (dayOfWeek: number, isEnabled: boolean) => {
    const current = getHoursForDay(dayOfWeek);
    setEditedHours({
      ...editedHours,
      [dayOfWeek]: { ...current, isEnabled },
    });
  };

  const handleTimeChange = (
    dayOfWeek: number,
    field: "startTime" | "endTime",
    value: string
  ) => {
    const current = getHoursForDay(dayOfWeek);
    setEditedHours({
      ...editedHours,
      [dayOfWeek]: { ...current, [field]: value },
    });
  };

  const hasAnyChanges = () => {
    return Object.keys(editedHours).length > 0;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Working Hours</CardTitle>
            <CardDescription>
              Set your available hours for each day of the week. These will be
              used when scheduling meetings.
            </CardDescription>
          </div>
          <Button
            onClick={handleSaveAll}
            disabled={!hasAnyChanges() || setWorkingHours.isPending}
          >
            {setWorkingHours.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {DAY_NAMES.map((dayName, dayOfWeek) => {
          const hours = getHoursForDay(dayOfWeek);

          return (
            <div
              key={dayOfWeek}
              className="flex items-center gap-4 p-4 rounded-lg border bg-card"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <Switch
                    checked={hours.isEnabled}
                    onCheckedChange={(checked) =>
                      handleToggleDay(dayOfWeek, checked)
                    }
                  />
                  <Label className="font-medium min-w-[100px]">{dayName}</Label>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <div className="flex-1">
                  <Input
                    type="time"
                    value={hours.startTime}
                    onChange={(e) =>
                      handleTimeChange(dayOfWeek, "startTime", e.target.value)
                    }
                    disabled={!hours.isEnabled}
                    className="appearance-none bg-input-field [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                  />
                </div>
                <span className="text-muted-foreground">to</span>
                <div className="flex-1">
                  <Input
                    type="time"
                    value={hours.endTime}
                    onChange={(e) =>
                      handleTimeChange(dayOfWeek, "endTime", e.target.value)
                    }
                    className="appearance-none bg-input-field [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                    disabled={!hours.isEnabled}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
