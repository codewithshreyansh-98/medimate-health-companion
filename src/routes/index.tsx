import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Bell, FileText, Lock, ScanLine, Sparkles, FolderHeart, ShieldCheck, Eye, UserCheck, Upload, CheckCircle2, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/medimate/Logo";
import { DashboardPreview } from "@/components/medimate/DashboardPreview";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MediMate — Healthcare, made intelligent" },
      { name: "description", content: "Understand your prescriptions, discover your medicines and manage your health with one intelligent companion." },
      { property: "og:title", content: "MediMate — Healthcare, made intelligent" },
      { property: "og:description", content: "Your personal health companion for prescriptions, medicines and reminders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: FileText, title: "Prescription Reader", text: "Upload, type or dictate a prescription. MediMate pulls out medicines, strengths and schedules — and flags anything it isn't sure about." },
  { icon: ScanLine, title: "Medicine Scanner", text: "Photograph packaging or scan a barcode to see ingredients, uses, precautions and expiry at a glance." },
  { icon: Bell, title: "Smart Reminders", text: "Recurring schedules with taken, skipped and snoozed tracking, plus alerts before medicines expire." },
  { icon: FolderHeart, title: "Health Records", text: "Prescriptions, reports and personal metrics in one private, searchable timeline." },
  { icon: Sparkles, title: "AI Health Assistant", text: "Ask about a medicine or a line on your prescription and get clear, cautious explanations." },
  { icon: CalendarClock, title: "Expiry Tracking", text: "Know what's running low or about to expire before it becomes a problem." },
];

const steps = [
  { icon: Upload, title: "Add your prescription", text: "Snap a photo, upload a PDF, type it in or simply say it out loud." },
  { icon: UserCheck, title: "Verify every detail", text: "Review what was extracted. Uncertain fields are highlighted for you to confirm." },
  { icon: CheckCircle2, title: "Stay on track", text: "MediMate builds your schedule and reminds you — exactly as your doctor prescribed." },
];

function Landing() {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#privacy" className="hover:text-foreground">Privacy</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? <><Button size="sm" asChild><Link to="/app">Dashboard</Link></Button><Button variant="ghost" size="sm" onClick={() => void signOut()}>Log out</Button></> : <><Button variant="ghost" size="sm" asChild><Link to="/auth">Log in</Link></Button><Button size="sm" asChild><Link to="/auth" search={{ mode: "signup" }}>Get Started</Link></Button></>}
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="grid-bg pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
        <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-20 text-center sm:pt-28">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs text-accent">
            <Sparkles className="size-3.5" /> Your Personal Health Companion
          </span>
          <h1 className="animate-fade-up text-glow mx-auto mt-6 max-w-3xl text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl [animation-delay:80ms]">
            Healthcare, made intelligent.
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg text-muted-foreground [animation-delay:160ms]">
            Understand your prescriptions, discover your medicines and manage your health with one intelligent companion.
          </p>
          <div className="animate-fade-up mt-9 flex flex-wrap justify-center gap-3 [animation-delay:240ms]">
            <Button size="lg" className="shadow-glow" asChild>
              <Link to="/auth" search={{ mode: "signup" }}>Get Started <ArrowRight /></Link>
            </Button>
            <Button size="lg" variant="outline" className="border-border bg-card/50" asChild>
              <Link to="/demo/$section" params={{ section: 'dashboard' }}>Explore Demo</Link>
            </Button>
          </div>
          <div className="animate-fade-up mx-auto mt-16 max-w-4xl text-left [animation-delay:320ms]">
            <DashboardPreview />
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-5 py-24">
        <p className="text-sm font-medium text-primary">Features</p>
        <h2 className="mt-2 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">Everything your medicine cabinet wishes it could tell you.</h2>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group bg-card p-7 transition-colors hover:bg-surface">
              <f.icon className="size-5 text-primary transition-transform group-hover:scale-110" />
              <h3 className="mt-5 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="border-y border-border bg-sidebar/50">
        <div className="mx-auto max-w-6xl px-5 py-24">
          <p className="text-sm font-medium text-primary">How it works</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Three steps. You stay in control.</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="relative rounded-2xl border border-border bg-card p-7">
                <span className="absolute right-6 top-6 text-5xl font-extrabold text-foreground/5">0{i + 1}</span>
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><s.icon className="size-5" /></span>
                <h3 className="mt-5 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="privacy" className="mx-auto max-w-6xl px-5 py-24">
        <div className="grid items-center gap-12 rounded-3xl border border-border bg-card p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary shadow-glow"><Lock className="size-5" /></span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight">Your health data stays yours.</h2>
            <p className="mt-4 text-muted-foreground">MediMate is designed around privacy and safety. It explains — it never prescribes. Every extracted detail is reviewed by you before it's saved.</p>
          </div>
          <ul className="space-y-4">
            {[
              [ShieldCheck, "Private by design", "Records are tied to your account only and never shared."],
              [Eye, "Uncertainty is visible", "Anything unclear is highlighted instead of guessed."],
              [UserCheck, "You verify, always", "Nothing is saved until you confirm it."],
            ].map(([I, t, d]) => {
              const Icon = I as typeof Lock;
              return (
                <li key={t as string} className="flex gap-4 rounded-xl border border-border bg-background/50 p-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div><p className="font-medium">{t as string}</p><p className="text-sm text-muted-foreground">{d as string}</p></div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-xs text-muted-foreground">MediMate provides information only and is not a substitute for professional medical advice. Always follow your doctor's instructions.</p>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#privacy" className="hover:text-foreground">Privacy</a>
            <Link to="/demo/$section" params={{ section: 'dashboard' }} className="hover:text-foreground">Demo</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
