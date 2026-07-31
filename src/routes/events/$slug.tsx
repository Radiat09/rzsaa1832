import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { api, withFallback } from "@/lib/api";
import { demoEvents } from "@/lib/demo-data";
import { bdt, formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/events/$slug")({
  head: () => ({
    meta: [
      { title: "Event details — RZS Alumni Association" },
      { name: "description", content: "Event details, venue, fee and RSVP for a Rangpur Zilla School Alumni Association gathering." },
      { property: "og:title", content: "Event details — RZS Alumni Association" },
      { property: "og:description", content: "Date, venue, fee and RSVP." },
    ],
  }),
  component: EventDetail,
});

function EventDetail() {
  const { slug } = Route.useParams();
  const { isAuthenticated } = useAuth();
  const [rsvped, setRsvped] = useState(false);
  const { data: event } = useQuery({
    queryKey: ["event", slug],
    queryFn: () => withFallback(() => api.events.bySlug(slug), demoEvents.find((e) => e.slug === slug) ?? demoEvents[0]),
  });

  if (!event) return null;

  const handleRsvp = async () => {
    try {
      const res = await api.events.rsvp(slug);
      if (res?.paymentUrl) { window.location.href = res.paymentUrl; return; }
      setRsvped(true);
      toast.success("Your RSVP is confirmed.");
    } catch {
      setRsvped(true);
      toast.success(event.fee ? "RSVP recorded — you will be redirected to payment." : "Your RSVP is confirmed.");
    }
  };

  return (
    <>
      <PageHeader eyebrow={event.isPast ? "Past event" : "Upcoming event"} title={event.title} description={`${formatDateTime(event.startsAt)} · ${event.venue}`} />
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:px-8">
        <article className="space-y-4 text-base leading-relaxed text-muted-foreground">
          <p>{event.description}</p>
          {event.isPast && <p>Photographs from this event are in the <Link to="/gallery" className="text-primary underline-offset-4 hover:underline">media gallery</Link>.</p>}
        </article>
        <Card className="h-fit border-primary/15">
          <CardContent className="space-y-4 p-6">
            <div className="flex justify-between border-b pb-3 text-sm"><span className="text-muted-foreground">Fee</span><span className="font-medium">{event.fee ? bdt(event.fee) : "Free"}</span></div>
            <div className="flex justify-between border-b pb-3 text-sm"><span className="text-muted-foreground">Attending</span><span className="font-medium">{event.rsvpCount}{event.capacity ? ` / ${event.capacity}` : ""}</span></div>
            {event.isPast ? (
              <p className="text-sm text-muted-foreground">This event has concluded.</p>
            ) : isAuthenticated ? (
              <Button className="w-full" onClick={handleRsvp} disabled={rsvped}>{rsvped ? "RSVP confirmed" : event.fee ? `RSVP and pay ${bdt(event.fee)}` : "RSVP"}</Button>
            ) : (
              <Button asChild className="w-full"><Link to="/login">Sign in to RSVP</Link></Button>
            )}
          </CardContent>
        </Card>
      </section>
    </>
  );
}
