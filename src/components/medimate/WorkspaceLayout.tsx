import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, FileText, FolderHeart, LayoutDashboard, Menu, Pill, ScanLine, Settings, Sparkles, X, LogOut } from "lucide-react";
import { Logo } from "@/components/medimate/Logo";
import { DemoBadge } from "@/components/medimate/ui";
import { demoUser } from "@/lib/demo-data";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useHealth } from "@/hooks/use-health";
import { toast } from "sonner";
import { useDoseNotifications } from '@/hooks/use-dose-notifications';
import { cn } from "@/lib/utils";



const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/prescriptions", label: "Prescription Reader", icon: FileText },
  { to: "/app/scanner", label: "Medicine Scanner", icon: ScanLine },
  { to: "/app/medicines", label: "My Medicines", icon: Pill },
  { to: "/app/reminders", label: "Reminders", icon: Bell },
  { to: "/app/records", label: "Health Records", icon: FolderHeart },
  { to: "/app/assistant", label: "AI Assistant", icon: Sparkles },
  { to: "/app/settings", label: "Settings", icon: Settings },
] as const;

function SidebarContent({ onNavigate, demo }: { onNavigate?: () => void; demo: boolean }) {
  const { user, signOut } = useAuth();
  const health = useHealth(!demo);
  const name = demo ? demoUser.name : (health.data?.profile?.full_name || user?.email || "Your account");
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5"><Logo to={demo ? "/demo" : "/app"} /></div>
      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={demo ? "/demo/$section" : n.to}
            params={demo ? { section: n.to === "/app" ? "dashboard" : n.to.split("/")[2] ?? "dashboard" } : {}}
            onClick={onNavigate}
            activeOptions={{ exact: "exact" in n }}
            className="group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
            activeProps={{ className: "bg-sidebar-accent !text-foreground before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:rounded-full before:bg-primary" }}
          >
            <n.icon className="size-4 shrink-0 group-[.bg-sidebar-accent]:text-primary" />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="m-3 rounded-xl border border-border bg-card p-3">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-primary/15 text-sm font-semibold text-primary">{name.slice(0,2).toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{name}</p>
            {demo ? <DemoBadge label="Guest · demo" /> : <p className="truncate text-xs text-muted-foreground">{user?.email}</p>}
          </div>
          {demo ? <Link to="/" aria-label="Exit demo" className="text-muted-foreground hover:text-foreground"><LogOut className="size-4" /></Link> : <Button size="icon" variant="ghost" aria-label="Sign out" onClick={() => void signOut().catch(e => toast.error(e.message))}><LogOut className="size-4" /></Button>}
        </div>
      </div>
    </div>
  );
}

function NotificationMonitor() { useDoseNotifications(); return null; }

export function WorkspaceLayout({ demo = false }: { demo?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      {!demo && <NotificationMonitor />}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        <SidebarContent demo={demo} />
      </aside>
      <div className={cn("fixed inset-0 z-40 lg:hidden", open ? "" : "pointer-events-none")}>
        <div className={cn("absolute inset-0 bg-background/70 backdrop-blur-sm transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside className={cn("absolute inset-y-0 left-0 w-72 border-r border-sidebar-border bg-sidebar transition-transform", open ? "translate-x-0" : "-translate-x-full")}>
          <Button variant="ghost" size="icon" className="absolute right-4 top-5 text-muted-foreground" onClick={() => setOpen(false)} aria-label="Close menu"><X className="size-5" /></Button>
          <SidebarContent demo={demo} onNavigate={() => setOpen(false)} />
        </aside>
      </div>
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/70 px-4 backdrop-blur-xl lg:hidden">
          <Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open menu" className="text-muted-foreground"><Menu className="size-5" /></Button>
          <Logo to={demo ? "/demo" : "/app"} />
          <Link to={demo ? "/demo/$section" : "/app/reminders"} params={demo ? { section:"reminders" } : {}} aria-label="Reminders" className="text-muted-foreground"><Bell className="size-5" /></Link>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
