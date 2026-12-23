"use client";

import { ArrowLeft, CalendarCheck, ShieldCheck, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/shared/eyebrow";
import { Logo } from "@/components/shared/logo";

const HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    text: "Hourly slot discovery across approved Dhaka turfs.",
  },
  {
    icon: ShieldCheck,
    text: "PostgreSQL slotKey locks prevent concurrent double bookings.",
  },
  {
    icon: Zap,
    text: "Owner approval + server-verified SSLCommerz checkout.",
  },
];

interface AuthShellProps {
  children: ReactNode;
  eyebrow?: string;
  headingLine?: string;
  headingAccent?: string;
  description?: string;
}

export function AuthShell({
  children,
  eyebrow,
  headingLine,
  headingAccent,
  description,
}: AuthShellProps) {
  const pathname = usePathname();
  const isRegister = pathname?.startsWith("/register");

  const resolvedEyebrow =
    eyebrow ?? (isRegister ? "Create your account" : "Welcome to Pitchora");
  const resolvedHeadingLine =
    headingLine ?? (isRegister ? "Your next game" : "Good to see");
  const resolvedHeadingAccent =
    headingAccent ?? (isRegister ? "starts here." : "you again.");
  const resolvedDescription =
    description ??
    (isRegister
      ? "Book approved Dhaka turfs by the hour or list your own pitch with zero double bookings."
      : "Pick up where you left off, confirm your next hour on the pitch, or manage incoming venue requests.");

  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[1.2fr_1fr]">
      {/* Mobile brand header */}
      <div className="border-b border-white/10 bg-surface-deep px-4 py-4 text-surface-deep-foreground lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <Logo tone="inverse" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-surface-deep-foreground/80 hover:text-lime"
          >
            <ArrowLeft className="size-3.5" />
            Back to site
          </Link>
        </div>
      </div>

      {/* Desktop ~55% dark-green brand panel */}
      <aside className="relative hidden overflow-hidden bg-surface-deep p-12 text-surface-deep-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="diagonal-sweep-sage absolute inset-y-0 right-0 w-1/3 bg-white/[0.03]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
          <div className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/40" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Logo tone="inverse" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-surface-deep-foreground/85 transition-colors hover:bg-white/10 hover:text-lime"
          >
            <ArrowLeft className="size-3.5" />
            Back to site
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <Eyebrow tone="inverse">{resolvedEyebrow}</Eyebrow>
            <h1 className="font-serif text-4xl leading-[1.06] font-semibold tracking-tight xl:text-5xl">
              {resolvedHeadingLine}{" "}
              <span className="block italic text-lime">
                {resolvedHeadingAccent}
              </span>
            </h1>
            <p className="text-sm leading-relaxed text-surface-deep-foreground/75 sm:text-base">
              {resolvedDescription}
            </p>
          </div>

          <ul className="space-y-3 text-sm text-surface-deep-foreground/85">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-lime">
                  <Icon className="size-4" />
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 max-w-md rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
          <p className="font-serif text-sm italic text-surface-deep-foreground">
            “Less planning. More playing.”
          </p>
          <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-lime">
            The Pitchora way · Dhaka
          </p>
        </div>
      </aside>

      {/* Cream right panel */}
      <main className="flex items-center justify-center bg-cream px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
