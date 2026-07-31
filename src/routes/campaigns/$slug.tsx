import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { API_CONFIGURED, api, withFallback } from "@/lib/api";
import { demoCampaigns } from "@/lib/demo-data";
import { bdt, formatDate } from "@/lib/format";
import { donationSchema, type DonationInput } from "@/lib/schemas";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/campaigns/$slug")({
  head: () => ({
    meta: [
      { title: "Donate to a campaign — RZS Alumni Association" },
      { name: "description", content: "Contribute to a Rangpur Zilla School Alumni Association appeal. Every donation is receipted and published in the public ledger." },
      { property: "og:title", content: "Donate — RZS Alumni Association" },
      { property: "og:description", content: "Support scholarships, laboratories and teacher welfare." },
    ],
  }),
  component: CampaignDetail,
});

function CampaignDetail() {
  const { slug } = Route.useParams();
  const { data: campaign } = useQuery({
    queryKey: ["campaign", slug],
    queryFn: () => withFallback(() => api.campaigns.bySlug(slug), demoCampaigns.find((c) => c.slug === slug) ?? demoCampaigns[0]),
  });

  const form = useForm<DonationInput>({
    resolver: zodResolver(donationSchema),
    defaultValues: { amount: 1000, anonymous: false, message: "" },
  });

  if (!campaign) return null;
  const pct = Math.min(100, Math.round((campaign.raised / campaign.goal) * 100));

  const onSubmit = async (values: DonationInput) => {
    if (!API_CONFIGURED) {
      toast.info(`Demo donation of ${bdt(values.amount)} recorded for preview only.`);
      return;
    }

    try {
      const res = await api.campaigns.donate(slug, { amount: values.amount, anonymous: values.anonymous });
      window.location.href = res.paymentUrl;
    } catch {
      toast.error("Payment checkout could not be started. Please try again.");
    }
  };

  return (
    <>
      <PageHeader eyebrow="Campaign" title={campaign.title} description={campaign.summary} />
      <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8">
        <Card className="h-fit border-primary/15">
          <CardContent className="p-6">
            <Progress value={pct} className="h-3" />
            <div className="mt-3 flex justify-between text-sm">
              <span className="font-display text-2xl font-semibold tabular-nums">{bdt(campaign.raised)}</span>
              <span className="self-end text-muted-foreground">of {bdt(campaign.goal)}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{campaign.donors} donors · closes {formatDate(campaign.endsAt)}</p>
          </CardContent>
        </Card>

        <Card className="border-primary/15">
          <CardContent className="p-6">
            <h2 className="font-display text-xl font-semibold">Make a donation</h2>
            <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <div>
                <Label htmlFor="amount">Amount (BDT)</Label>
                <Input id="amount" type="number" min={100} className="mt-1.5" {...form.register("amount", { valueAsNumber: true })} />
                {form.formState.errors.amount && <p className="mt-1 text-sm text-destructive">{form.formState.errors.amount.message}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {[1000, 5000, 25000, 100000].map((v) => (
                    <Button key={v} type="button" size="sm" variant="outline" onClick={() => form.setValue("amount", v, { shouldValidate: true })}>{bdt(v)}</Button>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="message">Message (optional)</Label>
                <Textarea id="message" className="mt-1.5" maxLength={300} {...form.register("message")} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <Label htmlFor="anonymous" className="text-sm font-normal">Donate anonymously</Label>
                <Switch id="anonymous" checked={form.watch("anonymous")} onCheckedChange={(v) => form.setValue("anonymous", v)} />
              </div>
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>Continue to payment</Button>
              <p className="text-xs text-muted-foreground">You will be redirected to the payment gateway. A receipt is issued automatically and the donation appears in the public ledger within one working day.</p>
            </form>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
