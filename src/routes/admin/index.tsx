import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { demoVerifications, demoElection, demoLedger, demoFeed } from "@/lib/demo-data";
import { bdt, formatDate } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Panel — RZS Alumni Association" },
      { name: "description", content: "Committee tools for approving members, moderating the feed, publishing ledger entries and managing the election." },
      { property: "og:title", content: "Admin Panel — RZS Alumni Association" },
      { property: "og:description", content: "Committee tools for approving members, moderating the feed, publishing ledger entries and managing the election." },
    ],
  }),
  component: Admin,
});

function Admin() {
  const { user } = useAuth();
  const [pending, setPending] = useState(demoVerifications);

  if (user?.role !== "committee_admin" && user?.role !== "super_admin") {
    return (
      <>
        <PageHeader eyebrow="Restricted" title="Admin panel" description="Only committee members with an administrator role can open this area." />
        <section className="mx-auto max-w-md px-4 py-12 text-center sm:px-6"><Button asChild><Link to="/login">Sign in as admin</Link></Button></section>
      </>
    );
  }

  const decide = (id: string, approved: boolean) => {
    setPending((prev) => prev.filter((row) => row.id !== id));
    toast.success(approved ? "Membership approved and payment link sent." : "Application returned for more information.");
  };

  return (
    <>
      <PageHeader eyebrow="Committee tools" title="Admin panel" description="Approvals, moderation and financial publishing. Every action here is written to the audit log." />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Tabs defaultValue="members">
          <TabsList className="flex-wrap">
            <TabsTrigger value="members">Membership ({pending.length})</TabsTrigger>
            <TabsTrigger value="finance">Finance</TabsTrigger>
            <TabsTrigger value="election">Election</TabsTrigger>
            <TabsTrigger value="moderation">Moderation</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-6 space-y-4">
            {pending.length === 0 && <p className="text-sm text-muted-foreground">No applications waiting.</p>}
            {pending.map((m) => (
              <Card key={m.id} className="border-primary/15">
                <CardContent className="flex flex-wrap items-center gap-4 p-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{m.fullName} <Badge variant="secondary" className="ml-2">SSC {m.sscBatch}</Badge></p>
                    <p className="text-sm text-muted-foreground">{m.email} · applied {formatDate(m.submittedAt)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => decide(m.id, false)}>Return</Button>
                    <Button size="sm" onClick={() => decide(m.id, true)}>Approve</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="finance" className="mt-6">
            <Card className="border-primary/15">
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold">Recent ledger entries</h2>
                <ul className="mt-4 divide-y">
                  {demoLedger.slice(0, 6).map((e) => (
                    <li key={e.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <span>{e.description}</span>
                      <span className={`tabular-nums ${e.type === "income" ? "text-success" : "text-destructive"}`}>{e.type === "income" ? "+" : "−"}{bdt(e.amount)}</span>
                    </li>
                  ))}
                </ul>
                <Button className="mt-5" variant="outline" onClick={() => toast.success("Entry form opens here in the full build.")}>Record new entry</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="election" className="mt-6">
            <Card className="border-primary/15">
              <CardContent className="p-5">
                <h2 className="font-display text-lg font-semibold">{demoElection.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{demoElection.candidates.length} nominations · {demoElection.votesCast} ballots cast</p>
                <ul className="mt-4 divide-y">
                  {demoElection.candidates.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <span>{c.fullName} <span className="text-muted-foreground">· SSC {c.sscBatch}</span></span>
                      <Badge variant={c.status === "approved" ? "default" : "secondary"}>{c.status}</Badge>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="moderation" className="mt-6 space-y-4">
            {demoFeed.slice(0, 4).map((p) => (
              <Card key={p.id} className="border-primary/15">
                <CardContent className="p-5">
                  <p className="text-sm">{p.body}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Badge variant="secondary">{p.isAnonymous ? "Anonymous" : p.authorName}</Badge>
                    <Button size="sm" variant="outline" className="ml-auto" onClick={() => toast.success("Post hidden pending review.")}>Hide</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </section>
    </>
  );
}
