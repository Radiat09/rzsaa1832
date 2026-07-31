import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, MapPin, Briefcase } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoDirectory } from "@/lib/demo-data";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/directory")({
  head: () => ({
    meta: [
      { title: "Alumni Directory — RZS Alumni Association" },
      {
        name: "description",
        content:
          "Search former students of Rangpur Zilla School by SSC batch year, profession and location. Only members who opted into directory visibility are listed.",
      },
      { property: "og:title", content: "Alumni Directory — Rangpur Zilla School" },
      {
        property: "og:description",
        content: "Find classmates by batch, profession or city.",
      },
    ],
  }),
  component: Directory,
});

const ALL = "all";

function Directory() {
  const { data } = useQuery({
    queryKey: ["directory"],
    queryFn: () =>
      withFallback(
        () => api.directory.list({ page: 1 }).then((res) => res.items),
        demoDirectory,
      ),
  });

  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState(ALL);
  const [profession, setProfession] = useState(ALL);
  const [location, setLocation] = useState(ALL);
  const [groupByBatch, setGroupByBatch] = useState(false);

  const people = data ?? [];

  const options = useMemo(
    () => ({
      batches: [...new Set(people.map((p) => p.sscBatch))].sort((a, b) => b - a),
      professions: [...new Set(people.map((p) => p.profession))].sort(),
      locations: [...new Set(people.map((p) => p.location))].sort(),
    }),
    [people],
  );

  const filtered = useMemo(
    () =>
      people.filter((person) => {
        const q = query.trim().toLowerCase();
        if (q && !`${person.fullName} ${person.organization ?? ""}`.toLowerCase().includes(q))
          return false;
        if (batch !== ALL && String(person.sscBatch) !== batch) return false;
        if (profession !== ALL && person.profession !== profession) return false;
        if (location !== ALL && person.location !== location) return false;
        return true;
      }),
    [people, query, batch, profession, location],
  );

  const grouped = useMemo(() => {
    const map = new Map<number, typeof filtered>();
    filtered.forEach((person) => {
      map.set(person.sscBatch, [...(map.get(person.sscBatch) ?? []), person]);
    });
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [filtered]);

  return (
    <>
      <PageHeader
        eyebrow="Directory"
        title="Find your batchmates"
        description="Listed here are members who chose to appear in the directory. Contact details are never shown publicly — reach out through the community feed or the association office."
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-3 rounded-md border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name"
              className="pl-9"
              maxLength={80}
            />
          </div>
          <Select value={batch} onValueChange={setBatch}>
            <SelectTrigger>
              <SelectValue placeholder="SSC batch" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value={ALL}>All batches</SelectItem>
              {options.batches.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  SSC {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={profession} onValueChange={setProfession}>
            <SelectTrigger>
              <SelectValue placeholder="Profession" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value={ALL}>All professions</SelectItem>
              {options.professions.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={location} onValueChange={setLocation}>
            <SelectTrigger>
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value={ALL}>Everywhere</SelectItem>
              {options.locations.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {filtered.length} of {people.length} listed alumni
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={groupByBatch ? "outline" : "default"}
              onClick={() => setGroupByBatch(false)}
            >
              Card view
            </Button>
            <Button
              size="sm"
              variant={groupByBatch ? "default" : "outline"}
              onClick={() => setGroupByBatch(true)}
            >
              Group by batch
            </Button>
          </div>
        </div>

        {groupByBatch ? (
          <div className="mt-8 space-y-10">
            {grouped.map(([year, members]) => (
              <div key={year}>
                <h2 className="crest-rule font-display text-2xl font-semibold">SSC {year}</h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {members.map((person) => (
                    <PersonCard key={person.id} person={person} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <StaggerGrid className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((person) => (
              <StaggerItem key={person.id}>
                <PersonCard person={person} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}

        {filtered.length === 0 && (
          <p className="mt-16 text-center text-sm text-muted-foreground">
            No alumni match those filters yet.
          </p>
        )}
      </section>
    </>
  );
}

function PersonCard({
  person,
}: {
  person: { fullName: string; sscBatch: number; profession: string; organization?: string; location: string; memberId: string };
}) {
  const initials = person.fullName
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <Card className="h-full border-primary/15 transition-shadow hover:shadow-md">
      <CardContent className="flex gap-4 p-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-primary font-display text-base font-semibold text-primary-foreground">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold">{person.fullName}</p>
          <Badge variant="secondary" className="mt-1">
            SSC {person.sscBatch}
          </Badge>
          <p className="mt-2 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <Briefcase className="size-3.5 shrink-0" /> {person.profession}
          </p>
          <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" /> {person.location}
          </p>
          <p className="mt-2 font-mono text-[0.7rem] text-muted-foreground/70">{person.memberId}</p>
        </div>
      </CardContent>
    </Card>
  );
}
