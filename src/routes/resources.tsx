import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoResources } from "@/lib/demo-data";
import { formatDate, titleCase } from "@/lib/format";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: "Files & Resources — RZS Alumni Association" },
      { name: "description", content: "Downloadable notices, membership and nomination forms, audited reports and old syllabi from Rangpur Zilla School." },
      { property: "og:title", content: "Files & Resources — RZS Alumni Association" },
      { property: "og:description", content: "Notices, forms, reports and archived syllabi." },
    ],
  }),
  component: Resources,
});

const categories = ["all", "notice", "form", "report", "syllabus"] as const;

function Resources() {
  const { data } = useQuery({ queryKey: ["resources"], queryFn: () => withFallback(() => api.resources.list(), demoResources) });
  const [filter, setFilter] = useState<string>("all");
  const files = (data ?? []).filter((f) => filter === "all" || f.category === filter);

  return (
    <>
      <PageHeader eyebrow="Downloads" title="Files & resources" description="The constitution, official forms, audited reports and an archive of old syllabi kept for members." />
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button key={c} size="sm" variant={filter === c ? "default" : "outline"} onClick={() => setFilter(c)}>{titleCase(c)}</Button>
          ))}
        </div>
        <ul className="mt-8 divide-y rounded-md border bg-card">
          {files.map((file) => (
            <li key={file.id} className="flex flex-wrap items-center gap-4 p-5">
              <FileText className="size-5 shrink-0 text-accent-foreground" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{file.title}</p>
                <p className="text-xs text-muted-foreground">{titleCase(file.category)} · {(file.sizeKb / 1024).toFixed(1)} MB · updated {formatDate(file.updatedAt)}</p>
              </div>
              <Button asChild size="sm" variant="outline"><a href={file.fileUrl} download><Download className="size-4" /> Download</a></Button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
