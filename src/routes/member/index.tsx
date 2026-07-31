import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, Vote, Wallet, Users } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { demoEvents, demoElection } from "@/lib/demo-data";
import { bdt, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/member/")({
  head: () => ({
    meta: [
      { title: "Member Dashboard — RZS Alumni Association" },
      { name: "description", content: "Your Rangpur Zilla School Alumni Association membership: dues status, ballot access, RSVPs and profile." },
      { property: "og:title", content: "Member Dashboard — RZS Alumni Association" },
      { property: "og:description", content: "Your Rangpur Zilla School Alumni Association membership: dues status, ballot access, RSVPs and profile." },
    ],
  }),
  component: MemberHome,
});

function MemberHome() {
  const { user, isAuthenticated } = useAuth();
  const upcoming = demoEvents.filter((e) => !e.isPast).slice(0, 2);

  if (!isAuthenticated || !user) {
    return (
      <>
        <PageHeader eyebrow="Members only" title="Member dashboard" description="This area is for verified, paid-up members." />
        <section className="mx-auto max-w-md px-4 py-12 text-center sm:px-6">
          <Button asChild><Link to="/login">Sign in</Link></Button>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader eyebrow={`Membership no. ${user.memberId}`} title={`Welcome, ${user.fullName.split(" ")[0]}`} description={`SSC ${user.sscBatch} · ${user.membershipStatus === "active" ? "Active member" : "Membership pending"}`} />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<Wallet className="size-5" />} label="Dues status" value={user.membershipStatus === "active" ? "Paid" : "Outstanding"} sub={user.membershipExpiresAt ? `Valid to ${formatDate(user.membershipExpiresAt)}` : bdt(1000)} />
          <StatCard icon={<Vote className="size-5" />} label="Ballot" value={user.membershipStatus === "active" ? "Eligible" : "Not eligible"} sub={demoElection.title} />
          <StatCard icon={<CalendarDays className="size-5" />} label="Your RSVPs" value={"3"} sub="This year" />
          <StatCard icon={<Users className="size-5" />} label="Batch" value={`SSC ${user.sscBatch}`} sub="View your batch group" />
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="border-primary/15">
            <CardContent className="p-6">
              <h2 className="font-display text-xl font-semibold">Election</h2>
              <p className="mt-2 text-sm text-muted-foreground">Voting closes {formatDate(demoElection.votingClosesAt)}.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild><Link to="/member/vote">Cast your vote</Link></Button>
                <Button asChild variant="outline"><Link to="/member/candidacy">File candidacy</Link></Button>
              </div>
            </CardContent>
          </Card>
          <Card className="border-primary/15">
            <CardContent className="p-6">
              <h2 className="font-display text-xl font-semibold">Upcoming events</h2>
              <ul className="mt-4 space-y-3">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 text-sm">
                    <Link to="/events/$slug" params={{ slug: e.slug }} className="font-medium gold-underline">{e.title}</Link>
                    <Badge variant="secondary">{formatDate(e.startsAt)}</Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <Card className="border-primary/15">
      <CardContent className="p-5">
        <span className="text-accent-foreground">{icon}</span>
        <p className="mt-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
        <p className="mt-1 font-display text-xl font-semibold">{value}</p>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </CardContent>
    </Card>
  );
}
