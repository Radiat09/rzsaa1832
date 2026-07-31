import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api, withFallback } from "@/lib/api";
import { demoJobs } from "@/lib/demo-data";
import { formatDate, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/jobs")({
  head: () => ({
    meta: [
      { title: "Jobs & Mentorship — RZS Alumni Association" },
      { name: "description", content: "Job openings and mentorship offers posted by alumni of Rangpur Zilla School for fellow members and recent graduates." },
      { property: "og:title", content: "Jobs & Mentorship — RZS Alumni Association" },
      { property: "og:description", content: "Openings and mentorship offers from alumni." },
    ],
  }),
  component: Jobs,
});

const filters = ["all", "full_time", "part_time", "internship", "mentorship"] as const;

function Jobs() {
  const { data } = useQuery({ queryKey: ["jobs"], queryFn: () => withFallback(() => api.jobs.list(), demoJobs) });
  const [filter, setFilter] = useState<string>("all");
  const jobs = (data ?? []).filter((j) => filter === "all" || j.type === filter);

  return (
    <>
      <PageHeader eyebrow="Career" title="Jobs & mentorship" description="Posted by members, for members. The association does not vet employers — apply with the same care you would anywhere else." />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{titleCase(f)}</Button>
          ))}
        </div>
        <StaggerGrid className="mt-8 grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <StaggerItem key={job.id}>
              <Card className="h-full border-primary/15">
                <CardContent className="flex h-full flex-col p-6">
                  <Badge variant="secondary" className="w-fit">{titleCase(job.type)}</Badge>
                  <h2 className="mt-3 font-display text-xl font-semibold leading-snug">{job.title}</h2>
                  <p className="text-sm text-muted-foreground">{job.company} · {job.location}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{job.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-5 text-xs text-muted-foreground">
                    <span>Posted by {job.postedBy} (SSC {job.postedByBatch}) · {formatDate(job.postedAt)}</span>
                    {job.applyUrl && <Button asChild size="sm" variant="outline"><a href={job.applyUrl}>Apply</a></Button>}
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
