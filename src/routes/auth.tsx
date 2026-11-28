import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/medimate/Logo";

type Search = { mode?: "signup" | "login" };

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): Search => (s["mode"] === "signup" ? { mode: "signup" } : {}),
  head: () => ({
    meta: [
      { title: "Sign in — MediMate" },
      { name: "description", content: "Sign in or create your MediMate account, or continue in demo mode." },
      { property: "og:title", content: "Sign in — MediMate" },
      { property: "og:description", content: "Access your personal health companion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Accounts are not connected yet; this opens the demo workspace.
    toast.info("Account sign-in isn't connected yet — opening demo mode.");
    void navigate({ to: "/app" });
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-border bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -left-20 bottom-0 size-[420px] rounded-full bg-primary/20 blur-[120px]" />
        <div className="relative"><Logo /></div>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">Your prescriptions,<br /><span className="text-primary">finally understood.</span></h2>
          <p className="mt-4 max-w-md text-muted-foreground">Join MediMate to read prescriptions, identify medicines and never miss a dose.</p>
        </div>
        <p className="relative text-xs text-muted-foreground">Information only. Not a substitute for medical advice.</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold tracking-tight">{isSignup ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {isSignup ? "Already have an account? " : "New to MediMate? "}
            <Link to="/auth" search={isSignup ? {} : { mode: "signup" }} className="text-primary hover:underline">
              {isSignup ? "Log in" : "Sign up"}
            </Link>
          </p>
          <form onSubmit={submit} className="mt-8 space-y-4">
            {isSignup && (
              <div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" required placeholder="Your name" /></div>
            )}
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required placeholder="you@example.com" /></div>
            <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" required minLength={8} placeholder="At least 8 characters" /></div>
            <Button type="submit" className="w-full" disabled={loading}>{isSignup ? "Create account" : "Log in"} <ArrowRight /></Button>
          </form>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" /></div>
          <Button variant="outline" className="w-full border-primary/30 bg-primary/5" onClick={() => void navigate({ to: "/app" })}>Continue as Guest (Demo Mode)</Button>
          <p className="mt-6 flex gap-2 rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
            <Info className="size-4 shrink-0 text-warning" /> Accounts aren't connected yet in this build. All screens use clearly labelled demo data.
          </p>
        </div>
      </div>
    </div>
  );
}
