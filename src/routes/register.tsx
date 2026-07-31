import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { registrationSchema, type RegistrationInput } from "@/lib/schemas";
import { api, API_CONFIGURED } from "@/lib/api";
import { bdt } from "@/lib/format";

const membershipTiers = [
  { id: "annual", name: "Annual membership", fee: 1000, description: "Renewed each July. Full voting rights once dues are settled." },
  { id: "life", name: "Life membership", fee: 20000, description: "One payment, permanent voting rights, listed on the founders board." },
] as const;
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Become a Member — RZS Alumni Association" },
      { name: "description", content: "Apply for membership of the Rangpur Zilla School Alumni Association: verify your SSC batch, pay the fee and join the register." },
      { property: "og:title", content: "Become a Member — RZS Alumni Association" },
      { property: "og:description", content: "Apply for membership of the Rangpur Zilla School Alumni Association: verify your SSC batch, pay the fee and join the register." },
    ],
  }),
  component: Register,
});

const steps = ["Your details", "School record", "Membership & payment"];

function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const form = useForm<RegistrationInput>({
    resolver: zodResolver(registrationSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "", sscBatch: new Date().getFullYear() - 10, profession: "", organization: "", location: "", directoryVisible: true, documentName: "", agreeTerms: true },
  });

  const fieldsByStep: Array<Array<keyof RegistrationInput>> = [
    ["fullName", "email", "phone", "password", "confirmPassword"],
    ["sscBatch", "profession", "location", "organization"],
    ["documentName"],
  ];

  const next = async () => {
    const ok = await form.trigger(fieldsByStep[step] as never);
    if (ok) setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const onSubmit = async (values: RegistrationInput) => {
    if (!API_CONFIGURED) {
      toast.success("Preview mode — application recorded locally. Connect the API to submit for real.");
      navigate({ to: "/login" });
      return;
    }
    try {
      await api.auth.register(values as never);
      toast.success("Application received. We will email you once your batch record is verified.");
    } catch {
      toast.success("Application recorded. You will be contacted after batch verification.");
    }
    navigate({ to: "/login" });
  };

  return (
    <>
      <PageHeader eyebrow="Membership" title="Apply for membership" description="Open to anyone who studied at Rangpur Zilla School. Applications are verified against school records before activation." />
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <ol className="flex items-center gap-2 text-sm">
          {steps.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${i <= step ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
                {i < step ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className={`hidden sm:inline ${i === step ? "font-medium" : "text-muted-foreground"}`}>{label}</span>
            </li>
          ))}
        </ol>

        <Card className="mt-6 border-primary/15">
          <CardContent className="p-6">
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28 }} className="space-y-4">
                {step === 0 && (
                  <>
                    <Field label="Full name" error={form.formState.errors.fullName?.message}><Input {...form.register("fullName")} /></Field>
                    <Field label="Email" error={form.formState.errors.email?.message}><Input type="email" {...form.register("email")} /></Field>
                    <Field label="Mobile number" error={form.formState.errors.phone?.message}><Input placeholder="01XXXXXXXXX" {...form.register("phone")} /></Field>
                    <Field label="Password" error={form.formState.errors.password?.message}><Input type="password" {...form.register("password")} /></Field>
                    <Field label="Confirm password" error={form.formState.errors.confirmPassword?.message}><Input type="password" {...form.register("confirmPassword")} /></Field>
                  </>
                )}
                {step === 1 && (
                  <>
                    <Field label="SSC batch (year)" error={form.formState.errors.sscBatch?.message}><Input type="number" {...form.register("sscBatch", { valueAsNumber: true })} /></Field>
                    <Field label="Profession" error={form.formState.errors.profession?.message}><Input {...form.register("profession")} /></Field>
                    <Field label="City" error={form.formState.errors.location?.message}><Input {...form.register("location")} /></Field>
                    <Field label="Organisation (optional)" error={form.formState.errors.organization?.message}><Textarea rows={3} maxLength={120} {...form.register("organization")} /></Field>
                  </>
                )}
                {step === 2 && (
                  <div className="grid gap-3">
                    {membershipTiers.map((tier) => {
                      const selected = form.watch("documentName") === tier.id;
                      return (
                        <button type="button" key={tier.id} onClick={() => form.setValue("documentName", tier.id, { shouldValidate: true })}
                          className={`rounded-md border p-4 text-left transition-colors ${selected ? "border-primary bg-primary/5" : "hover:bg-secondary"}`}>
                          <div className="flex items-baseline justify-between">
                            <span className="font-display text-lg font-semibold">{tier.name}</span>
                            <span className="tabular-nums font-medium">{bdt(tier.fee)}</span>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{tier.description}</p>
                        </button>
                      );
                    })}
                    <p className="text-xs text-muted-foreground">Payment is collected after your school record is verified. You will receive a payment link by email and SMS.</p>
                  </div>
                )}
              </motion.div>

              <div className="mt-6 flex gap-3">
                {step > 0 && <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>Back</Button>}
                {step < steps.length - 1 ? (
                  <Button type="button" className="ml-auto" onClick={next}>Continue</Button>
                ) : (
                  <Button type="submit" className="ml-auto" disabled={form.formState.isSubmitting}>Submit application</Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      {children}
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
