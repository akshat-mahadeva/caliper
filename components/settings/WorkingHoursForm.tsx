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

  const handleSaveDay = async (dayOfWeek: number) => {
    const hours = getHoursForDay(dayOfWeek);

    await setWorkingHours.mutateAsync({
      userId,
      input: {
        dayOfWeek,
        startTime: hours.startTime,
        endTime: hours.endTime,
        isEnabled: hours.isEnabled,
      },
    });

    // Clear local edit state after save
    const newEditedHours = { ...editedHours };
    delete newEditedHours[dayOfWeek];
    setEditedHours(newEditedHours);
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

  const hasChanges = (dayOfWeek: number) => {
    return editedHours[dayOfWeek] !== undefined;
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
        <CardTitle>Working Hours</CardTitle>
        <CardDescription>
          Set your available hours for each day of the week. These will be used
          when scheduling meetings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {DAY_NAMES.map((dayName, dayOfWeek) => {
          const hours = getHoursForDay(dayOfWeek);
          const changed = hasChanges(dayOfWeek);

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
                    disabled={!hours.isEnabled}
                  />
                </div>
              </div>

              <Button
                size="sm"
                onClick={() => handleSaveDay(dayOfWeek)}
                disabled={!changed || setWorkingHours.isPending}
                variant={changed ? "default" : "outline"}
              >
                {setWorkingHours.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
