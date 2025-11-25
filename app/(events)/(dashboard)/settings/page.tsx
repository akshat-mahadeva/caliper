"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WorkingHoursForm } from "@/components/settings/WorkingHoursForm";
import { BusyPeriodsManager } from "@/components/settings/BusyPeriodsManager";
import { DailyBreakForm } from "@/components/settings/DailyBreakForm";
import EditProfileForm from "@/components/user/EditProfileForm";
import { useUser } from "@/hooks/use-user";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-muted-foreground">
          Please log in to access settings.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl w-full mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your profile, availability, and calendar settings.
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-[800px]">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="availability">Availability</TabsTrigger>
          <TabsTrigger value="daily-break">Daily Break</TabsTrigger>
          <TabsTrigger value="busy-periods">Busy Periods</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardContent>
              <EditProfileForm
                defaultValues={{
                  name: user.name || "",
                  timezone: user.timezone || "UTC",
                }}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="availability" className="space-y-4">
          <WorkingHoursForm userId={user.id} />
        </TabsContent>

        <TabsContent value="daily-break" className="space-y-4">
          <DailyBreakForm />
        </TabsContent>

        <TabsContent value="busy-periods" className="space-y-4">
          <BusyPeriodsManager userId={user.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
