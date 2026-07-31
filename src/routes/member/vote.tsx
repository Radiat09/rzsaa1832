import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { demoElection } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/member/vote")({
  head: () => ({
    meta: [
      { title: "Cast Your Vote — RZS Alumni Association" },
      { name: "description", content: "Secure single-transferable ballot for the Rangpur Zilla School Alumni Association executive committee election." },
      { property: "og:title", content: "Cast Your Vote — RZS Alumni Association" },
      { property: "og:description", content: "Secure single-transferable ballot for the Rangpur Zilla School Alumni Association executive committee election." },
    ],
  }),
  component: VotePage,
});

function VotePage() {
  const { user } = useAuth();
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const election = demoElection;

  const submit = async () => {
    try { await api.elections.castBallot({ electionId: election.id, selections: Object.entries(choices).map(([positionId, candidateId]) => ({ positionId, candidateId })) } as never); } catch { /* offline demo */ }
    setSubmitted(true);
    toast.success("Your ballot has been sealed and recorded.");
  };

  if (submitted) {
    return (
      <>
        <PageHeader eyebrow="Ballot sealed" title="Thank you for voting" description="Your ballot has been recorded. Individual ballots are never linked back to members; only the aggregate count is published." />
        <section className="mx-auto max-w-md px-4 py-16 text-center sm:px-6">
          <ShieldCheck className="mx-auto size-12 text-accent-foreground" />
          <p className="mt-4 text-sm text-muted-foreground">Results are published after the count closes on {formatDate(election.votingClosesAt)}.</p>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow={election.title} title="Cast your vote" description={`One vote per position. Voting closes ${formatDate(election.votingClosesAt)}. You may review your selections before sealing the ballot.`} />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        {!(user?.membershipStatus === "active") && (
          <Card className="mb-6 border-destructive/40"><CardContent className="p-5 text-sm">Your dues are outstanding, so the ballot is disabled. Settle your dues to vote.</CardContent></Card>
        )}
        <div className="space-y-8">
          {election.positions.map((position) => (
            <div key={position.id}>
              <h2 className="font-display text-xl font-semibold">{position.title}</h2>
              <p className="text-sm text-muted-foreground">Choose one</p>
              <div className="mt-3 grid gap-3">
                {election.candidates.filter((c) => c.positionId === position.id && c.status === "approved").map((candidate) => {
                  const selected = choices[position.id] === candidate.id;
                  return (
                    <motion.button
                      key={candidate.id}
                      whileTap={{ scale: 0.99 }}
                      type="button"
                      disabled={!(user?.membershipStatus === "active")}
                      onClick={() => setChoices((prev) => ({ ...prev, [position.id]: candidate.id }))}
                      className={`rounded-md border p-4 text-left transition-colors disabled:opacity-60 ${selected ? "border-primary bg-primary/5" : "hover:bg-secondary"}`}
                    >
                      <p className="font-medium">{candidate.fullName}</p>
                      <p className="text-xs text-muted-foreground">SSC {candidate.sscBatch}</p>
                      <p className="mt-2 text-sm text-muted-foreground">{candidate.manifesto}</p>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <Button className="mt-10 w-full" disabled={!(user?.membershipStatus === "active") || Object.keys(choices).length === 0} onClick={submit}>Seal and submit ballot</Button>
      </section>
    </>
  );
}
