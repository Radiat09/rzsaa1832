import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoElection } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/elections/results")({
  head: () => ({
    meta: [
      { title: "Election Results — RZS Alumni Association" },
      {
        name: "description",
        content:
          "Official published results of the Rangpur Zilla School Alumni Association executive committee election, position by position.",
      },
      { property: "og:title", content: "Election Results — RZS Alumni Association" },
      { property: "og:description", content: "Certified counts published by the election commission." },
    ],
  }),
  component: Results,
});

function Results() {
  const { data: election } = useQuery({
    queryKey: ["election-results"],
    queryFn: () => withFallback(() => api.elections.results(demoElection.id), demoElection),
  });

  const positions = election?.positions ?? [];
  const turnout =
    election?.eligibleVoters && election.votesCast
      ? Math.round((election.votesCast / election.eligibleVoters) * 100)
      : 0;

  return (
    <>
      <PageHeader
        eyebrow="Official record"
        title="Election results"
        description="Counts certified by the election commission. Figures below are final unless a formal objection is upheld within seven days of publication."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <Card className="border-primary/15">
          <CardContent className="grid gap-6 p-6 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Election</p>
              <p className="mt-1 font-medium">{election?.title}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Count closed
              </p>
              <p className="mt-1 font-medium">
                {election ? formatDate(election.votingClosesAt) : "—"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Turnout</p>
              <p className="mt-1 font-medium tabular-nums">
                {turnout}% ({election?.votesCast?.toLocaleString("en-BD") ?? 0} of{" "}
                {election?.eligibleVoters?.toLocaleString("en-BD") ?? 0})
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-10 space-y-10">
          {positions.map((position) => {
            const candidates = (election?.candidates ?? [])
              .filter((c) => c.positionId === position.id && c.status === "approved")
              .sort((a, b) => (b.votes ?? 0) - (a.votes ?? 0));
            if (candidates.length === 0) return null;
            return (
              <div key={position.id}>
                <h2 className="font-display text-xl font-semibold">{position.title}</h2>
                <p className="text-sm text-muted-foreground">
                  {position.seats} seat{position.seats > 1 ? "s" : ""}
                </p>
                <div className="mt-4 overflow-hidden rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Candidate</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead className="text-right">Votes</TableHead>
                        <TableHead className="text-right">Outcome</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {candidates.map((candidate, index) => (
                        <TableRow key={candidate.id}>
                          <TableCell className="font-medium">{candidate.fullName}</TableCell>
                          <TableCell>SSC {candidate.sscBatch}</TableCell>
                          <TableCell className="text-right tabular-nums">
                            {(candidate.votes ?? 0).toLocaleString("en-BD")}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {index < position.seats ? (
                              <span className="font-medium text-success">Elected</span>
                            ) : (
                              <span className="text-muted-foreground">Not elected</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-12 border-t pt-6 text-xs leading-relaxed text-muted-foreground">
          Objections must be submitted in writing to the election commission at the association
          office within seven days of the publication date, accompanied by the prescribed fee as
          set out in Article 14 of the constitution.
        </p>
      </section>
    </>
  );
}
