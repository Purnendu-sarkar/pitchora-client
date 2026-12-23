import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  tone?: "default" | "inverse";
  className?: string;
}

export function Logo({ href = "/", tone = "default", className }: LogoProps) {
  const isInverse = tone === "inverse";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isInverse ? "text-surface-deep-foreground" : "text-primary",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative flex size-8 items-center justify-center rounded-xl border transition-colors",
          isInverse
            ? "border-white/15 bg-white/10 text-lime"
            : "border-primary/15 bg-primary text-lime",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <line x1="12" y1="5" x2="12" y2="19" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-lime ring-2 ring-background" />
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight lowercase">
        pitchora
      </span>
    </Link>
  );
}
