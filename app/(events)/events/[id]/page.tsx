// app/events/[id]/page.tsx
import { getEventById } from "@/actions/google-calendar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const event = await getEventById(id);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{event.summary}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3">
          {event.description}
        </p>
        <div className="space-y-2">
          <div>
            <strong>Start:</strong>{" "}
            {event.start?.dateTime
              ? new Date(event.start.dateTime).toLocaleString()
              : event.start?.date}
          </div>
          <div>
            <strong>End:</strong>{" "}
            {event.end?.dateTime
              ? new Date(event.end.dateTime).toLocaleString()
              : event.end?.date}
          </div>
          {event.attendees?.length ? (
            <div>
              <strong>Attendees:</strong>
              <ul className="list-disc pl-6">
                {event.attendees.map((a: any) => (
                  <li key={a.email}>{a.email}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
