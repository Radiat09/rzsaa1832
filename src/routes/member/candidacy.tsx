import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { demoElection } from "@/lib/demo-data";
import { candidacySchema, type CandidacyInput } from "@/lib/schemas";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/member/candidacy")({
  head: () => ({
    meta: [
      { title: "File Candidacy — RZS Alumni Association" },
      { name: "description", content: "Nominate yourself for a position on the executive committee of the Rangpur Zilla School Alumni Association." },
      { property: "og:title", content: "File Candidacy — RZS Alumni Association" },
      { property: "og:description", content: "Nominate yourself for a position on the executive committee of the Rangpur Zilla School Alumni Association." },
    ],
  }),
  component: Candidacy,
});

function Candidacy() {
  const form = useForm<CandidacyInput>({
    resolver: zodResolver(candidacySchema),
    defaultValues: { positionId: demoElection.positions[0]?.id ?? "", manifesto: "", photoName: "portrait.jpg", confirmFee: true },
  });

  const onSubmit = async (values: CandidacyInput) => {
    try { const body = new FormData(); Object.entries(values).forEach(([k, v]) => body.append(k, String(v))); await api.elections.fileCandidacy(demoElection.id, body); } catch { /* offline demo */ }
    toast.success("Nomination filed. The election commission will confirm eligibility within three working days.");
    form.reset();
  };

  return (
    <>
      <PageHeader eyebrow={demoElection.title} title="File your candidacy" description="Open to members whose dues have been continuously paid for at least two years. A proposer and a seconder are confirmed by the commission after filing." />
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Card className="border-primary/15">
          <CardContent className="p-6">
            <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <div>
                <Label className="mb-1.5 block">Position</Label>
                <Select value={form.watch("positionId")} onValueChange={(v) => form.setValue("positionId", v, { shouldValidate: true })}>
                  <SelectTrigger><SelectValue placeholder="Select a position" /></SelectTrigger>
                  <SelectContent>
                    {demoElection.positions.map((p) => <SelectItem key={p.id} value={p.id}>{p.title}</SelectItem>)}
                  </SelectContent>
                </Select>
                {form.formState.errors.positionId && <p className="mt-1 text-sm text-destructive">{form.formState.errors.positionId.message}</p>}
              </div>
              <div>
                <Label className="mb-1.5 block">Manifesto (max 800 characters)</Label>
                <Textarea rows={7} maxLength={800} {...form.register("manifesto")} />
                {form.formState.errors.manifesto && <p className="mt-1 text-sm text-destructive">{form.formState.errors.manifesto.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>File nomination</Button>
            </form>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
