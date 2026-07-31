import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoNews } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { StaggerGrid, StaggerItem } from "@/components/motion/Reveal";

export const Route = createFileRoute("/news/")({
  head: () => ({
    meta: [
      { title: "News & Announcements — RZS Alumni Association" },
      { name: "description", content: "Official announcements from the Rangpur Zilla School Alumni Association: scholarships, projects, elections and meetings." },
      { property: "og:title", content: "News & Announcements — RZS Alumni Association" },
      { property: "og:description", content: "Official notices from the association." },
    ],
  }),
  component: News,
});

function News() {
  const { data } = useQuery({ queryKey: ["news"], queryFn: () => withFallback(() => api.news.list(), demoNews) });
  return (
    <>
      <PageHeader eyebrow="Notices" title="News & announcements" description="Everything the committee publishes officially appears here first." />
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <StaggerGrid className="divide-y">
          {(data ?? []).map((item) => (
            <StaggerItem key={item.id}>
              <article className="py-8 first:pt-0">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{formatDate(item.publishedAt)} · {item.author}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold leading-snug">
                  <Link to="/news/$slug" params={{ slug: item.slug }} className="gold-underline">{item.title}</Link>
                </h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.excerpt}</p>
              </article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>
    </>
  );
}
