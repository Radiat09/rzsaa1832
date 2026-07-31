import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageHeader, SectionHeading } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & History — RZS Alumni Association" },
      {
        name: "description",
        content:
          "The history of Rangpur Zilla School and its alumni association, and how membership, nomination and voting actually work.",
      },
      { property: "og:title", content: "About the RZS Alumni Association" },
      {
        property: "og:description",
        content: "School history, association history, and our governance model explained.",
      },
    ],
  }),
  component: About,
});

const timeline = [
  {
    year: "1832",
    title: "The school is founded",
    body: "Rangpur Zilla School opens as one of the earliest government schools in northern Bengal, teaching in both Bengali and English.",
  },
  {
    year: "1947",
    title: "A new country, the same gate",
    body: "Through partition and the years that followed, the school remained the region's principal secondary institution for boys.",
  },
  {
    year: "1971",
    title: "The war years",
    body: "Students and teachers of the school joined the liberation war. A memorial on the school grounds carries their names.",
  },
  {
    year: "1994",
    title: "The association is formed",
    body: "Alumni from the batches of the 1960s and 1970s formally register the association under the Societies Registration Act.",
  },
  {
    year: "2009",
    title: "The scholarship programme begins",
    body: "The first structured merit-and-need scholarship is awarded to twelve students. It now reaches one hundred students a year.",
  },
  {
    year: "2021",
    title: "Accounts go public",
    body: "Following a member resolution, the association begins publishing a line-by-line ledger with receipts on its website.",
  },
  {
    year: "2026",
    title: "Digital membership and online voting",
    body: "Membership, renewals, nominations and voting move online so that members outside Rangpur can participate fully.",
  },
];

const governance = [
  {
    title: "Membership",
    body: "Any former student of Rangpur Zilla School may apply. You submit proof of study — a certificate, testimonial, or transcript — which the membership sub-committee verifies. Once approved, you pay the subscription fee and receive a permanent member ID and a digital membership card.",
  },
  {
    title: "Nomination",
    body: "During the nomination window, any member whose subscription is active on the record date may file candidacy for one position. Each position carries a fixed, non-refundable nomination fee that is recorded as income in the public ledger. The election commission approves or rejects candidacies against the constitution.",
  },
  {
    title: "Voting",
    body: "Voting is online, one vote per position per member. Ballots are cast during a fixed window and are enforced server-side — the interface prevents a second vote, but so does the register. Results are counted and published on this website as soon as the window closes.",
  },
  {
    title: "The committee",
    body: "The executive committee serves a two-year term. It must meet at least quarterly, publish minutes within 72 hours, present audited accounts at the annual general meeting, and hand over to the next elected committee within thirty days of results.",
  },
];

function About() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".timeline-progress",
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "top",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 70%", end: "bottom 70%", scrub: 0.4 },
        },
      );
      gsap.utils.toArray<HTMLElement>(".timeline-item").forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, x: -24 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: { trigger: item, start: "top 85%", once: true },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A school of 1832, an association of its former students"
        description="We exist for two reasons: to give back to the school that taught us, and to give members a body they can trust with their money and their vote."
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="History" title="Nearly two centuries, in seven moments" />
        <div ref={trackRef} className="relative mt-12 pl-8 sm:pl-12">
          <div className="absolute left-2 top-0 h-full w-px bg-border sm:left-3" />
          <div className="timeline-progress absolute left-2 top-0 h-full w-px bg-accent sm:left-3" />
          <ol className="space-y-12">
            {timeline.map((entry) => (
              <li key={entry.year} className="timeline-item relative">
                <span className="absolute -left-[1.65rem] top-1.5 size-3 rounded-full border-2 border-accent bg-background sm:-left-[2.4rem]" />
                <p className="font-display text-2xl font-semibold text-accent-foreground">
                  {entry.year}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold">{entry.title}</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  {entry.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-parchment py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Governance"
            title="How membership, nomination and voting work"
            description="The rules below are drawn from the association constitution as amended in 2024. The full document is available on the Files & Resources page."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {governance.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.06}>
                <Card className="h-full border-primary/15">
                  <CardContent className="p-6">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-accent-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 font-display text-xl font-semibold">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
