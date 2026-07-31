import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoCommittee, demoCommitteeArchive } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { PageHeader, SectionHeading } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/committee")({
  head: () => ({
    meta: [
      { title: "Executive Committee — RZS Alumni Association" },
      {
        name: "description",
        content:
          "The current elected executive committee of the Rangpur Zilla School Alumni Association, with an archive of past committees.",
      },
      { property: "og:title", content: "Executive Committee — RZS Alumni Association" },
      {
        property: "og:description",
        content: "Who serves, in which position, for which term.",
      },
    ],
  }),
  component: CommitteePage,
});

function CommitteePage() {
  const { data: current } = useQuery({
    queryKey: ["committee-current"],
    queryFn: () => withFallback(() => api.committee.current(), demoCommittee),
  });
  const { data: archive } = useQuery({
    queryKey: ["committee-archive"],
    queryFn: () => withFallback(() => api.committee.archive(), demoCommitteeArchive),
  });

  return (
    <>
      <PageHeader
        eyebrow={`Term ${current?.termLabel ?? ""}`}
        title="The executive committee"
        description="Elected by the members, serving a two-year term. Every officer here was returned in a members-only online ballot; results are published on the elections page."
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(current?.members ?? []).map((member) => {
            const initials = member.fullName
              .split(" ")
              .map((p) => p[0])
              .slice(0, 2)
              .join("");
            return (
              <StaggerItem key={member.id}>
                <Card className="h-full overflow-hidden border-primary/15">
                  <div className="navy-panel flex items-center gap-4 px-5 py-5">
                    <span className="flex size-14 items-center justify-center rounded-sm border border-gold/50 bg-gold/10 font-display text-lg font-semibold text-gold">
                      {initials}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold text-navy-foreground">
                        {member.fullName}
                      </p>
                      <p className="text-xs uppercase tracking-[0.18em] text-gold">
                        {member.position}
                      </p>
                    </div>
                  </div>
                  <CardContent className="space-y-1 p-5 text-sm text-muted-foreground">
                    <p>SSC Batch {member.sscBatch}</p>
                    <p>
                      Term {formatDate(member.termStart)} – {formatDate(member.termEnd)}
                    </p>
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      <section className="bg-parchment py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Archive" title="Past committees" />
          <Accordion type="single" collapsible className="mt-8">
            {(archive ?? []).map((committee) => (
              <AccordionItem key={committee.id} value={committee.id}>
                <AccordionTrigger className="font-display text-lg">
                  {committee.termLabel}
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="divide-y">
                    {committee.members.map((member) => (
                      <li
                        key={member.id}
                        className="flex flex-wrap items-baseline justify-between gap-2 py-2.5"
                      >
                        <span className="font-medium">{member.fullName}</span>
                        <span className="text-sm text-muted-foreground">
                          {member.position} · SSC {member.sscBatch}
                        </span>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
    </>
  );
}
