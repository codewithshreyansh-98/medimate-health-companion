import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative grid size-8 place-items-center rounded-lg border border-primary/30 bg-sidebar shadow-glow", className)}>
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
        <path d="M12 4v16M4 12h16" stroke="var(--primary)" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="12" cy="12" r="2.2" fill="var(--accent)" />
      </svg>
    </span>
  );
}

export function Logo({ to = "/" }: { to?: "/" | "/app" | "/demo" }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-bold tracking-tight">
      <LogoMark />
      <span className="text-lg">Medi<span className="text-primary">Mate</span></span>
    </Link>
  );
}
