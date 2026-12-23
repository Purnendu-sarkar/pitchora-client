import { CalendarCheck, ShieldCheck, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/shared/logo";

const HIGHLIGHTS = [
  {
    icon: CalendarCheck,
    text: "Instant hourly slot discovery across Dhaka turfs.",
  },
  {
    icon: ShieldCheck,
    text: "Database-enforced slot locks prevent double bookings.",
  },
  {
    icon: Zap,
    text: "Owner approval and verified payments in one flow.",
  },
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
      {/* Mobile brand header */}
      <div className="border-b border-white/10 bg-surface-deep px-4 py-4 text-surface-deep-foreground lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3">
          <Logo tone="inverse" />
          <span className="text-xs text-surface-deep-foreground/75">
            Smart Turf Booking
          </span>
        </div>
      </div>

      {/* Desktop split brand panel with restrained pitch-line geometry */}
      <aside className="relative hidden overflow-hidden bg-gradient-to-b from-[#073B1D] to-surface-deep p-12 text-surface-deep-foreground lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {/* Halfway line */}
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
          {/* Center pitch circle */}
          <div className="absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
          {/* Center spot */}
          <div className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/30" />
        </div>

        <div className="relative z-10">
          <Logo tone="inverse" />
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
              <span className="size-1.5 rounded-full bg-lime" />
              Find your turf. Book your hour. Play your game.
            </span>
            <h1 className="text-3xl font-bold tracking-tight">
              Your match starts with a confirmed pitch.
            </h1>
          </div>

          <ul className="space-y-3.5 text-sm text-surface-deep-foreground/85">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-white/10 text-lime">
                  <Icon className="size-4" />
                </span>
                <span className="leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-surface-deep-foreground/60">
          Pitchora — Smart Turf Booking Platform
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
