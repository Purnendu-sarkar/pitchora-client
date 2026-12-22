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
        "inline-flex items-center gap-2.5 font-bold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md",
        isInverse ? "text-surface-deep-foreground" : "text-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <line x1="12" y1="5" x2="12" y2="19" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      </span>
      <span className="text-lg">Pitchora</span>
    </Link>
  );
}
