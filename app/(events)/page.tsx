// app/events/page.tsx (server component)
import { createEvent, getEvents } from "@/actions/google-calendar";
import { revalidatePath } from "next/cache";
import CreateEvent from "@/components/CreateEvent";

export default async function EventsPage() {
  type CalendarEvent = {
    id?: string;
    summary?: string;
    start?: { dateTime?: string; date?: string };
    attendees?: Array<unknown>;
  };

  const eventsRes = await getEvents();
  const events: CalendarEvent[] = (eventsRes?.items as CalendarEvent[]) ?? [];

  async function handleCreate(formData: FormData) {
    "use server";
    await createEvent({
      summary: formData.get("summary") as string,
      description: formData.get("description") as string,
      start: new Date(formData.get("start") as string).toISOString(),
      end: new Date(formData.get("end") as string).toISOString(),
    });

    revalidatePath("/events");
  }

  return (
    <div className="w-full">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">Upcoming events</h2>
          {/* Dialog trigger */}
          <CreateEvent action={handleCreate} />
        </div>

        <div className=" shadow rounded divide-y border">
          {events.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No upcoming events
            </div>
          )}

          {events.map((e: CalendarEvent) => {
            const start = e.start?.dateTime ?? e.start?.date;
            return (
              <a key={e.id} href={`/events/${e.id}`} className="block p-4 ">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-sm">
                      {e.summary || "(no title)"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {start ? new Date(start).toLocaleString() : "All day"}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {e.attendees?.length
                      ? `${e.attendees.length} attendee${
                          e.attendees.length > 1 ? "s" : ""
                        }`
                      : ""}
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
