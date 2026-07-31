import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoCampaigns } from "@/lib/demo-data";
import { bdt, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/campaigns/")({
  head: () => ({
    meta: [
      { title: "Donation Campaigns — RZS Alumni Association" },
      { name: "description", content: "Fund the science laboratory, the endowed scholarship fund and the retired teachers' welfare fund of Rangpur Zilla School." },
      { property: "og:title", content: "Donation Campaigns — RZS Alumni Association" },
      { property: "og:description", content: "Open appeals with live progress and published spending." },
    ],
  }),
  component: Campaigns,
});

function Campaigns() {
  const { data } = useQuery({ queryKey: ["campaigns"], queryFn: () => withFallback(() => api.campaigns.list(), demoCampaigns) });
  return (
    <>
      <PageHeader eyebrow="Appeals" title="Donation campaigns" description="Each campaign has a defined purpose and a closing date. Money raised is ring-fenced and appears as its own line in the public ledger." />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <StaggerGrid className="grid gap-6 md:grid-cols-3">
          {(data ?? []).map((c) => {
            const pct = Math.min(100, Math.round((c.raised / c.goal) * 100));
            return (
              <StaggerItem key={c.id}>
                <Card className="h-full border-primary/15">
                  <CardContent className="flex h-full flex-col p-6">
                    <h2 className="font-display text-xl font-semibold leading-snug">{c.title}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{c.summary}</p>
                    <div className="mt-5">
                      <Progress value={pct} className="h-2" />
                      <div className="mt-2 flex justify-between text-sm">
                        <span className="font-medium tabular-nums">{bdt(c.raised, { compact: true })}</span>
                        <span className="text-muted-foreground">of {bdt(c.goal, { compact: true })}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{c.donors} donors · closes {formatDate(c.endsAt)}</p>
                    </div>
                    <Button asChild className="mt-auto w-full pt-0" style={{ marginTop: "1.5rem" }}>
                      <Link to="/campaigns/$slug" params={{ slug: c.slug }}>Donate</Link>
                    </Button>
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>
    </>
  );
}
