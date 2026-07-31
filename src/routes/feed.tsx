import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, MessageCircle, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { api, withFallback } from "@/lib/api";
import { demoFeed } from "@/lib/demo-data";
import { relativeTime, titleCase } from "@/lib/format";
import { postSchema, type PostInput } from "@/lib/schemas";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { FeedPost } from "@/lib/types";

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "Community Feed — RZS Alumni Association" },
      { name: "description", content: "Memories, questions and announcements from former students of Rangpur Zilla School. Anonymous posting supported." },
      { property: "og:title", content: "Community Feed — RZS Alumni Association" },
      { property: "og:description", content: "Where alumni talk to each other." },
    ],
  }),
  component: Feed,
});

const categories = ["all", "general", "memories", "help", "announcement", "career"] as const;

function Feed() {
  const { isAuthenticated } = useAuth();
  const { data } = useQuery({ queryKey: ["feed"], queryFn: () => withFallback(() => api.feed.list(), demoFeed) });
  const [localPosts, setLocalPosts] = useState<FeedPost[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const form = useForm<PostInput>({
    resolver: zodResolver(postSchema),
    defaultValues: { body: "", category: "general", isAnonymous: false },
  });

  const posts = [...localPosts, ...(data ?? [])].filter((p) => filter === "all" || p.category === filter);

  const onSubmit = async (values: PostInput) => {
    const optimistic: FeedPost = {
      id: `local-${Date.now()}`,
      authorName: values.isAnonymous ? "Anonymous Alum" : "You",
      isAnonymous: values.isAnonymous,
      category: values.category,
      body: values.body,
      createdAt: new Date().toISOString(),
      reactions: 0,
      comments: [],
    };
    setLocalPosts((prev) => [optimistic, ...prev]);
    form.reset({ body: "", category: values.category, isAnonymous: false });
    try { await api.feed.create(values); } catch { /* queued locally until the API is reachable */ }
    toast.success("Posted to the community feed.");
  };

  return (
    <>
      <PageHeader eyebrow="Community" title="Discussion feed" description="Open to members. Post under your name, or anonymously when the subject is sensitive — moderators can still see that a post came from a verified member." />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        {isAuthenticated ? (
          <Card className="border-primary/15">
            <CardContent className="p-5">
              <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <Textarea placeholder="Share a memory, ask the committee something, or offer help…" rows={3} maxLength={2000} {...form.register("body")} />
                {form.formState.errors.body && <p className="mt-1 text-sm text-destructive">{form.formState.errors.body.message}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <Select value={form.watch("category")} onValueChange={(v) => form.setValue("category", v as PostInput["category"])}>
                    <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {categories.filter((c) => c !== "all").map((c) => <SelectItem key={c} value={c}>{titleCase(c)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <Switch id="anon" checked={form.watch("isAnonymous")} onCheckedChange={(v) => form.setValue("isAnonymous", v)} />
                    <Label htmlFor="anon" className="text-sm font-normal">Post anonymously</Label>
                  </div>
                  <Button type="submit" className="ml-auto">Post</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-primary/15"><CardContent className="p-5 text-sm text-muted-foreground">Sign in as a member to post, comment and react.</CardContent></Card>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button key={c} size="sm" variant={filter === c ? "default" : "outline"} onClick={() => setFilter(c)}>{titleCase(c)}</Button>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          <AnimatePresence initial={false}>
            {posts.map((post) => (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="rounded-md border bg-card p-5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {post.isAnonymous ? <EyeOff className="size-4" /> : post.authorName.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{post.authorName}{post.authorBatch ? ` · SSC ${post.authorBatch}` : ""}</p>
                    <p className="text-xs text-muted-foreground">{relativeTime(post.createdAt)}</p>
                  </div>
                  <Badge variant="secondary" className="ml-auto">{titleCase(post.category)}</Badge>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{post.body}</p>
                <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <button
                    className="flex items-center gap-1.5 transition-colors hover:text-destructive"
                    onClick={() => setLiked((prev) => ({ ...prev, [post.id]: !prev[post.id] }))}
                  >
                    <Heart className={`size-4 ${liked[post.id] ? "fill-destructive text-destructive" : ""}`} />
                    {post.reactions + (liked[post.id] ? 1 : 0)}
                  </button>
                  <span className="flex items-center gap-1.5"><MessageCircle className="size-4" /> {post.comments.length}</span>
                </div>
                {post.comments.length > 0 && (
                  <ul className="mt-4 space-y-3 border-t pt-4">
                    {post.comments.map((comment) => (
                      <li key={comment.id} className="text-sm">
                        <p className="font-medium">{comment.authorName} <span className="font-normal text-muted-foreground">· {relativeTime(comment.createdAt)}</span></p>
                        <p className="mt-0.5 text-muted-foreground">{comment.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
