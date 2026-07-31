import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api, withFallback } from "@/lib/api";
import { demoNews } from "@/lib/demo-data";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";

export const Route = createFileRoute("/news/$slug")({
  head: () => ({
    meta: [
      { title: "Announcement — RZS Alumni Association" },
      { name: "description", content: "An official announcement published by the Rangpur Zilla School Alumni Association." },
      { property: "og:title", content: "Announcement — RZS Alumni Association" },
      { property: "og:description", content: "Read the full notice from the association." },
    ],
  }),
  component: NewsDetail,
});

function NewsDetail() {
  const { slug } = Route.useParams();
  const { data: item } = useQuery({
    queryKey: ["news", slug],
    queryFn: () => withFallback(() => api.news.bySlug(slug), demoNews.find((n) => n.slug === slug) ?? demoNews[0]),
  });
  if (!item) return null;

  return (
    <>
      <PageHeader eyebrow={`${formatDate(item.publishedAt)} · ${item.author}`} title={item.title} />
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 text-base leading-relaxed text-muted-foreground sm:px-6 lg:px-8">
        {item.body.split("\n\n").map((para, i) => <p key={i}>{para}</p>)}
        <p className="pt-6"><Link to="/news" className="text-primary underline-offset-4 hover:underline">← All announcements</Link></p>
      </article>
    </>
  );
}
