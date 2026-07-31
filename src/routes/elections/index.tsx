import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CalendarClock, FileText, Gavel } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoElection } from "@/lib/demo-data";
import { bdt, formatDate, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/elections/")({
  head: () => ({
    meta: [
      { title: "Election Centre — RZS Alumni Association" },
      {
        name: "description",
        content:
          "Current election status, positions and nomination fees, candidate manifestos, and the voting timetable for the RZS Alumni Association.",
      },
      { property: "og:title", content: "Election Centre — RZS Alumni Association" },
      {
        property: "og:description",
        content: "Positions, nomination fees, candidates and the voting window.",
      },
    ],
  }),
  component: Elections,
});

function useCountdown(target?: string) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!target) return null;
  const diff = new Date(target).getTime() - now;
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function Elections() {
  const { data: election } = useQuery({
    queryKey: ["election-current"],
    queryFn: () => withFallback(() => api.elections.current(), demoElection),
  });
  const countdown = useCountdown(election?.votingOpensAt);

  const positions = election?.positions ?? [];
  const approved = (election?.candidates ?? []).filter((c) => c.status === "approved");

  return (
    <>
      <PageHeader
        eyebrow="Elections"
        title={election?.title ?? "Election centre"}
        description="Official notices of the election commission. Only members whose subscription is active on the record date may file candidacy or vote."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge className="bg-gold text-gold-foreground hover:bg-gold">
            {titleCase(election?.status ?? "")}
          </Badge>
          <Button asChild size="sm" variant="secondary">
            <Link to="/member/vote">Go to voting booth</Link>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-white/25 bg-transparent text-navy-foreground hover:bg-white/10"
          >
            <Link to="/member/candidacy">File candidacy</Link>
          </Button>
        </div>
      </PageHeader>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-primary/15 lg:col-span-2">
            <CardContent className="p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                <CalendarClock className="size-5 text-accent-foreground" /> Timetable
              </h2>
              <dl className="mt-5 divide-y text-sm">
                {[
                  ["Nominations open", election?.nominationOpensAt],
                  ["Nominations close", election?.nominationClosesAt],
                  ["Voting opens", election?.votingOpensAt],
                  ["Voting closes", election?.votingClosesAt],
                ].map(([label, value]) => (
                  <div key={label as string} className="flex justify-between py-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-medium">{value ? formatDate(value as string) : "—"}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>

          <Card className="border-primary/15">
            <CardContent className="p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                Voting opens in
              </p>
              {countdown ? (
                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  {[
                    ["Days", countdown.days],
                    ["Hrs", countdown.hours],
                    ["Min", countdown.minutes],
                    ["Sec", countdown.seconds],
                  ].map(([label, value]) => (
                    <div key={label as string} className="rounded-sm bg-secondary py-3">
                      <p className="font-display text-2xl font-semibold tabular-nums">
                        {String(value).padStart(2, "0")}
                      </p>
                      <p className="text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  The voting window is not currently counting down.
                </p>
              )}
              <p className="mt-5 text-sm text-muted-foreground">
                {election?.eligibleVoters?.toLocaleString("en-BD")} members eligible ·{" "}
                {election?.votesCast?.toLocaleString("en-BD")} votes cast
              </p>
              <Button asChild variant="link" className="mt-2 px-0 text-primary">
                <Link to="/elections/results">View published results</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <h2 className="crest-rule flex items-center gap-2 font-display text-2xl font-semibold">
            <Gavel className="size-5 text-accent-foreground" /> Positions & nomination fees
          </h2>
          <div className="mt-6 overflow-hidden rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Position</TableHead>
                  <TableHead className="text-center">Seats</TableHead>
                  <TableHead className="text-right">Nomination fee</TableHead>
                  <TableHead className="text-center">Candidates</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map((position) => (
                  <TableRow key={position.id}>
                    <TableCell className="font-medium">{position.title}</TableCell>
                    <TableCell className="text-center">{position.seats}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {bdt(position.nominationFee)}
                    </TableCell>
                    <TableCell className="text-center">
                      {approved.filter((c) => c.positionId === position.id).length}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Nomination fees are non-refundable and are recorded as income in the public ledger.
          </p>
        </div>

        <div className="mt-14 space-y-10">
          <h2 className="crest-rule flex items-center gap-2 font-display text-2xl font-semibold">
            <FileText className="size-5 text-accent-foreground" /> Candidates and manifestos
          </h2>
          {positions.map((position) => {
            const candidates = approved.filter((c) => c.positionId === position.id);
            if (candidates.length === 0) return null;
            return (
              <div key={position.id}>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {position.title}
                </h3>
                <div className="mt-4 grid gap-5 md:grid-cols-2">
                  {candidates.map((candidate) => (
                    <Card key={candidate.id} className="border-primary/15">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                          <span className="flex size-11 items-center justify-center rounded-sm bg-primary font-display text-sm font-semibold text-primary-foreground">
                            {candidate.fullName
                              .split(" ")
                              .map((p) => p[0])
                              .slice(0, 2)
                              .join("")}
                          </span>
                          <div>
                            <p className="font-display text-lg font-semibold">
                              {candidate.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              SSC {candidate.sscBatch}
                            </p>
                          </div>
                        </div>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                          {candidate.manifesto}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
