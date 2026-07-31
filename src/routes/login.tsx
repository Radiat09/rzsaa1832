import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/schemas";
import { useAuth } from "@/lib/auth";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Member Sign In — RZS Alumni Association" },
      { name: "description", content: "Sign in to your Rangpur Zilla School Alumni Association membership account to vote, RSVP and post." },
      { property: "og:title", content: "Member Sign In — RZS Alumni Association" },
      { property: "og:description", content: "Sign in to your Rangpur Zilla School Alumni Association membership account to vote, RSVP and post." },
    ],
  }),
  component: Login,
});

function Login() {
  const { login, signInAsDemo } = useAuth();
  const navigate = useNavigate();
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  const onSubmit = async (values: LoginInput) => {
    try {
      await login(values.email, values.password);
      toast.success("Welcome back.");
      navigate({ to: "/member" });
    } catch {
      toast.error("The API is not reachable. Use a demo role below to explore the member area.");
    }
  };

  return (
    <>
      <PageHeader eyebrow="Members" title="Sign in" description="Use the email address registered with your membership. Accounts are activated once the membership fee is confirmed." />
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <Card className="border-primary/15">
          <CardContent className="p-6">
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" className="mt-1.5" {...form.register("email")} />
                {form.formState.errors.email && <p className="mt-1 text-sm text-destructive">{form.formState.errors.email.message}</p>}
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" autoComplete="current-password" className="mt-1.5" {...form.register("password")} />
                {form.formState.errors.password && <p className="mt-1 text-sm text-destructive">{form.formState.errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>Sign in</Button>
            </form>
            <div className="mt-6 border-t pt-5">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Explore without an account</p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => { signInAsDemo("member"); navigate({ to: "/member" }); }}>As a member</Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={() => { signInAsDemo("committee_admin"); navigate({ to: "/admin" }); }}>As an admin</Button>
              </div>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">Not a member yet? <Link to="/register" className="text-primary underline-offset-4 hover:underline">Apply for membership</Link>.</p>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
