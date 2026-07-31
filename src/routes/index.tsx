import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Vote, Wallet, Users } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoElection, demoEvents, demoFinance, demoNews, demoStats } from "@/lib/demo-data";
import { bdt, formatDate } from "@/lib/format";
import { useCountUp } from "@/lib/use-gsap";
import { Reveal, StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const CrestScene = lazy(() => import("@/components/hero/CrestScene"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rangpur Zilla School Alumni Association — Official Home" },
      {
        name: "description",
        content:
          "Join 4,000+ former students of Rangpur Zilla School. Paid membership, committee elections, publicly audited accounts, events and a community feed.",
      },
      { property: "og:title", content: "Rangpur Zilla School Alumni Association" },
      {
        property: "og:description",
        content:
          "Membership, elections, transparent accounts and community for alumni of Rangpur Zilla School.",
      },
    ],
  }),
  component: Home,
});

function Stat({
  value,
  label,
  suffix,
  prefix,
}: {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
}) {
  const ref = useCountUp(value);
  return (
    <div className="border-l-2 border-gold/50 pl-4">
      <p className="font-display text-3xl font-semibold text-navy-foreground sm:text-4xl">
        {prefix}
        <span ref={ref}>0</span>
        {suffix}
      </p>
      <p className="mt-1 text-xs uppercase tracking-[0.18em] text-navy-foreground/60">{label}</p>
    </div>
  );
}

function Home() {
  const { data: stats } = useQuery({
    queryKey: ["stats"],
    queryFn: () => withFallback(() => api.stats.overview(), demoStats),
  });
  const { data: finance } = useQuery({
    queryKey: ["finance-summary"],
    queryFn: () => withFallback(() => api.finance.summary(), demoFinance),
  });
  const { data: events } = useQuery({
    queryKey: ["events"],
    queryFn: () => withFallback(() => api.events.list(), demoEvents),
  });
  const { data: news } = useQuery({
    queryKey: ["news"],
    queryFn: () => withFallback(() => api.news.list(), demoNews),
  });
  const { data: election } = useQuery({
    queryKey: ["election-current"],
    queryFn: () => withFallback(() => api.elections.current(), demoElection),
  });

  const upcoming = (events ?? []).filter((e) => !e.isPast).slice(0, 2);

  return (
    <>
      <section className="navy-panel relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:pb-24 lg:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              Established 1832 · Rangpur, Bangladesh
            </p>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] text-navy-foreground sm:text-5xl lg:text-6xl">
              The old boys of Rangpur Zilla School,
              <span className="text-gold"> still keeping the gate open.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-navy-foreground/75">
              A registered alumni body funded entirely by its members. We pay for scholarships,
              laboratories and welfare for retired teachers — and we publish every taka we handle,
              with receipts, on this website.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold-soft">
                <Link to="/register">
                  Become a member <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/25 bg-transparent text-navy-foreground hover:bg-white/10 hover:text-gold"
              >
                <Link to="/transparency">See where the money goes</Link>
              </Button>
            </div>
          </motion.div>

          <div className="relative h-[280px] sm:h-[380px] lg:h-[460px]">
            <ClientOnly fallback={null}>
              <Suspense fallback={null}>
                <CrestScene />
              </Suspense>
            </ClientOnly>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
            <Stat value={stats?.totalMembers ?? 0} label="Registered alumni" />
            <Stat value={stats?.activeMembers ?? 0} label="Subscriptions active" />
            <Stat
              value={Math.round((finance?.balance ?? 0) / 100000)}
              prefix="৳"
              suffix=" lakh"
              label="Fund balance"
            />
            <Stat value={stats?.batchesRepresented ?? 0} label="Batches represented" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <SectionHeading eyebrow="Our mission" title="Three obligations we accept" />
          </Reveal>
          <StaggerGrid className="grid gap-6 sm:grid-cols-3">
            {[
              {
                title: "Educate",
                body: "Merit and need scholarships for one hundred students a year, plus laboratory and library investment.",
              },
              {
                title: "Protect",
                body: "A welfare fund for retired teachers and for members' families in genuine distress.",
              },
              {
                title: "Account",
                body: "Quarterly public accounts with receipts, an annual independent audit, and elected officers.",
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <div className="h-full border-t-2 border-primary pt-4">
                  <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <section className="bg-parchment py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
          <Reveal className="lg:col-span-1">
            <Card className="h-full border-primary/20">
              <CardContent className="flex h-full flex-col p-6">
                <Vote className="size-6 text-accent" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Election
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold">{election?.title}</h3>
                <Badge variant="secondary" className="mt-3 w-fit">
                  Nominations close {election ? formatDate(election.nominationClosesAt) : "—"}
                </Badge>
                <p className="mt-3 text-sm text-muted-foreground">
                  {election?.positions.length} positions open. Only members with an active
                  subscription on the record date may vote or file candidacy.
                </p>
                <Button asChild variant="link" className="mt-auto w-fit px-0 text-primary">
                  <Link to="/elections">
                    Election centre <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-1">
            <Card className="h-full border-primary/20">
              <CardContent className="flex h-full flex-col p-6">
                <Wallet className="size-6 text-accent" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Transparency
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold">
                  {bdt(finance?.balance ?? 0)} in the fund
                </h3>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between border-b border-dashed pb-1">
                    <dt className="text-muted-foreground">Total income</dt>
                    <dd className="font-medium">{bdt(finance?.totalIncome ?? 0)}</dd>
                  </div>
                  <div className="flex justify-between border-b border-dashed pb-1">
                    <dt className="text-muted-foreground">Total spent</dt>
                    <dd className="font-medium">{bdt(finance?.totalExpense ?? 0)}</dd>
                  </div>
                </dl>
                <Button asChild variant="link" className="mt-auto w-fit px-0 text-primary">
                  <Link to="/transparency">
                    Open the ledger <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.16} className="lg:col-span-1">
            <Card className="h-full border-primary/20">
              <CardContent className="flex h-full flex-col p-6">
                <CalendarDays className="size-6 text-accent" />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Coming up
                </p>
                <ul className="mt-3 space-y-4">
                  {upcoming.map((event) => (
                    <li key={event.id}>
                      <Link
                        to="/events/$slug"
                        params={{ slug: event.slug }}
                        className="font-display text-base font-semibold hover:text-accent-foreground"
                      >
                        {event.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(event.startsAt)} · {event.venue}
                      </p>
                    </li>
                  ))}
                </ul>
                <Button asChild variant="link" className="mt-auto w-fit px-0 text-primary">
                  <Link to="/events">
                    All events <ArrowRight className="size-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <Reveal>
          <SectionHeading eyebrow="Latest" title="News from the association" />
        </Reveal>
        <StaggerGrid className="mt-10 grid gap-8 md:grid-cols-3">
          {(news ?? []).map((item) => (
            <StaggerItem key={item.id}>
              <article className="group h-full">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {formatDate(item.publishedAt)} · {item.author}
                </p>
                <h3 className="mt-3 font-display text-xl font-semibold leading-snug">
                  <Link
                    to="/news/$slug"
                    params={{ slug: item.slug }}
                    className="gold-underline"
                  >
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.excerpt}</p>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section className="navy-panel">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <Users className="size-6 text-gold" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-navy-foreground sm:text-3xl">
              Membership is BDT 2,000 a year, or BDT 20,000 for life.
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-navy-foreground/70">
              Registration requires proof that you studied at Rangpur Zilla School. Applications are
              verified by the membership sub-committee, usually within five working days.
            </p>
          </div>
          <Button asChild size="lg" className="bg-gold text-gold-foreground hover:bg-gold-soft">
            <Link to="/register">Start registration</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
