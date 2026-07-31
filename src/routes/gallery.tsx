import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Play, ImageIcon } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoAlbums } from "@/lib/demo-data";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Media Gallery — RZS Alumni Association" },
      { name: "description", content: "Photo and video albums from reunions, sports and school heritage of Rangpur Zilla School." },
      { property: "og:title", content: "Media Gallery — RZS Alumni Association" },
      { property: "og:description", content: "Albums from reunions, sports and school heritage." },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const { data } = useQuery({ queryKey: ["albums"], queryFn: () => withFallback(() => api.gallery.albums(), demoAlbums) });
  const albums = data ?? [];
  const [activeAlbum, setActiveAlbum] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const album = albums[activeAlbum];

  return (
    <>
      <PageHeader eyebrow="Gallery" title="Photographs & video" description="Contributed by members. If you hold negatives or prints from the school's older years, the archive sub-committee would like to hear from you." />
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {albums.map((a, i) => (
            <Button key={a.id} size="sm" variant={i === activeAlbum ? "default" : "outline"} onClick={() => setActiveAlbum(i)}>{a.title} · {a.year}</Button>
          ))}
        </div>

        <div className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4">
          {(album?.items ?? []).map((item, i) => (
            <motion.button
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: i * 0.03 }}
              onClick={() => setLightbox(i)}
              className="group mb-4 block w-full break-inside-avoid overflow-hidden rounded-md border bg-secondary text-left"
              style={{ aspectRatio: i % 3 === 0 ? "3 / 4" : i % 3 === 1 ? "4 / 3" : "1 / 1" }}
            >
              <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-primary/5 p-4 transition-colors group-hover:bg-primary/10">
                {item.type === "video" ? <Play className="size-6 text-accent-foreground" /> : <ImageIcon className="size-6 text-accent-foreground" />}
                <span className="text-center text-xs text-muted-foreground">{item.caption}</span>
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {lightbox !== null && album && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/95 p-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <button className="absolute right-5 top-5 rounded-sm p-2 text-navy-foreground" onClick={() => setLightbox(null)} aria-label="Close"><X className="size-6" /></button>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="flex aspect-[4/3] w-full max-w-3xl flex-col items-center justify-center rounded-md border border-white/15 bg-white/5"
            >
              <ImageIcon className="size-10 text-gold" />
              <p className="mt-4 text-sm text-navy-foreground/80">{album.items[lightbox]?.caption}</p>
              <p className="mt-1 text-xs text-navy-foreground/50">{album.title} · {lightbox + 1} of {album.items.length}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
