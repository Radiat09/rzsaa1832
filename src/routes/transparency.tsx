import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, Receipt } from "lucide-react";
import { api, withFallback } from "@/lib/api";
import { demoFinance, demoLedger } from "@/lib/demo-data";
import { bdt, formatDate, titleCase } from "@/lib/format";
import { useCountUp } from "@/lib/use-gsap";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const Route = createFileRoute("/transparency")({
  head: () => ({
    meta: [
      { title: "Financial Transparency — RZS Alumni Association" },
      {
        name: "description",
        content:
          "The public running ledger of the Rangpur Zilla School Alumni Association: income by source, itemised expenses with receipts, and downloadable audited reports.",
      },
      { property: "og:title", content: "Financial Transparency — RZS Alumni Association" },
      { property: "og:description", content: "Every taka in and out, with receipts." },
    ],
  }),
  component: Transparency,
});

function Transparency() {
  const { data: summary } = useQuery({
    queryKey: ["finance-summary"],
    queryFn: () => withFallback(() => api.finance.summary(), demoFinance),
  });
  const { data: ledger } = useQuery({
    queryKey: ["finance-ledger"],
    queryFn: () => withFallback(() => api.finance.ledger().then((r) => r.items), demoLedger),
  });

  const balanceRef = useCountUp(summary?.balance ?? 0, { duration: 1.6 });

  return (
    <>
      <PageHeader
        eyebrow="Public accounts"
        title="Financial transparency"
        description={`Updated ${summary ? formatDate(summary.updatedAt) : ""}. Figures below are drawn directly from the association's books and reconciled monthly by the treasurer.`}
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-3">
          <Card className="border-primary/15 sm:col-span-3">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Current fund balance
              </p>
              <p className="mt-2 font-display text-4xl font-semibold tabular-nums sm:text-5xl">
                ৳<span ref={balanceRef}>0</span>
              </p>
            </CardContent>
          </Card>
          <Card className="border-primary/15">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Total income
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
                {bdt(summary?.totalIncome ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-primary/15">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Total expenditure
              </p>
              <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
                {bdt(summary?.totalExpense ?? 0)}
              </p>
            </CardContent>
          </Card>
          <Card className="border-primary/15">
            <CardContent className="flex h-full flex-col justify-between p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Audited report
              </p>
              <Button asChild variant="outline" className="mt-3 w-full">
                <a href={summary?.reportUrl ?? "#"} download>
                  <Download className="size-4" /> FY 2025–26 (PDF)
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <h2 className="crest-rule font-display text-2xl font-semibold">Income by source</h2>
          <div className="mt-6 space-y-5">
            {(summary?.incomeBySource ?? []).map((row) => {
              const pct = Math.round((row.amount / (summary?.totalIncome || 1)) * 100);
              return (
                <div key={row.source}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-medium">{titleCase(row.source)}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {bdt(row.amount)} · {pct}%
                    </span>
                  </div>
                  <Progress value={pct} className="mt-2 h-2" />
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-14">
          <h2 className="crest-rule font-display text-2xl font-semibold">Running ledger</h2>
          <div className="mt-6 overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Income</TableHead>
                  <TableHead className="text-right">Expense</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(ledger ?? []).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(entry.date)}
                    </TableCell>
                    <TableCell className="min-w-[16rem] text-sm">{entry.description}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {titleCase(entry.category)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {entry.type === "income" ? bdt(entry.amount) : "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {entry.type === "expense" ? bdt(entry.amount) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {entry.receiptUrl ? (
                        <a
                          href={entry.receiptUrl}
                          className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
                        >
                          <Receipt className="size-3.5" /> View
                        </a>
                      ) : (
                        <span className="text-sm text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Receipts are scanned originals. Where a receipt is withheld, it is because it contains
            a beneficiary's personal medical or financial details; the amount is still shown.
          </p>
        </div>
      </section>
    </>
  );
}
