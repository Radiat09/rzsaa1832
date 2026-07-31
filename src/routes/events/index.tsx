import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoEvents } from "@/lib/demo-data";
import { bdt, formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/events/")({
  head: () => ({
    meta: [
      { title: "Events — RZS Alumni Association" },
      { name: "description", content: "Reunions, general meetings, career clinics and sports events for alumni of Rangpur Zilla School, with RSVP." },
      { property: "og:title", content: "Events — RZS Alumni Association" },
      { property: "og:description", content: "Upcoming gatherings and past event recaps." },
    ],
  }),
  component: Events,
});

function Events() {
  const { data } = useQuery({ queryKey: ["events"], queryFn: () => withFallback(() => api.events.list(), demoEvents) });
  const events = data ?? [];
  const upcoming = events.filter((e) => !e.isPast);
  const past = events.filter((e) => e.isPast);

  return (
    <>
      <PageHeader eyebrow="Calendar" title="Events" description="Reunions, the annual general meeting, career clinics and inter-batch sport. Members and their families are welcome at all of them." />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="crest-rule font-display text-2xl font-semibold">Upcoming</h2>
        <StaggerGrid className="mt-8 grid gap-5 md:grid-cols-2">
          {upcoming.map((event) => (
            <StaggerItem key={event.id}>
              <Card className="h-full border-primary/15">
                <CardContent className="flex h-full flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{formatDateTime(event.startsAt)}</Badge>
                    <Badge className={event.fee ? "bg-gold text-gold-foreground hover:bg-gold" : ""} variant={event.fee ? "default" : "outline"}>
                      {event.fee ? bdt(event.fee) : "Free"}
                    </Badge>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-semibold leading-snug">{event.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{event.venue}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{event.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="text-xs text-muted-foreground">{event.rsvpCount} attending</span>
                    <Button asChild size="sm"><Link to="/events/$slug" params={{ slug: event.slug }}>Details & RSVP</Link></Button>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <h2 className="crest-rule mt-16 font-display text-2xl font-semibold">Past events</h2>
        <ul className="mt-8 divide-y rounded-md border bg-card">
          {past.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <Link to="/events/$slug" params={{ slug: event.slug }} className="font-display text-lg font-semibold gold-underline">{event.title}</Link>
                <p className="text-sm text-muted-foreground">{formatDateTime(event.startsAt)} · {event.venue}</p>
              </div>
              <span className="text-sm text-muted-foreground">{event.rsvpCount} attended</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
