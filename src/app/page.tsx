import Link from "next/link";
import { ApiStatusIndicator } from "@/components/home/api-status-indicator";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-surface-deep text-surface-deep-foreground">
        <Container className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Logo tone="inverse" />
          <p className="text-sm text-surface-deep-foreground/80">
            Find your turf. Book your hour. Play your game.
          </p>
        </Container>
      </header>

      <section className="border-b border-white/10 bg-surface-deep text-surface-deep-foreground">
        <Container className="py-14 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
              <span className="size-1.5 rounded-full bg-lime" />
              Smart Turf Booking Platform
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Reserve your next pitch without phone tag or double bookings.
            </h1>
            <p className="text-base text-surface-deep-foreground/80 sm:text-lg">
              Find your turf. Book your hour. Play your game.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-10 px-5 font-semibold",
                )}
              >
                Browse turfs
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-10 border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
                )}
              >
                List your turf
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <main className="flex-1 py-12 sm:py-16">
        <Container className="space-y-6">
          <SectionHeading
            eyebrow="System Health"
            title="Foundation Check"
            description="Verifies Next.js rewrite proxy, TanStack Query provider, and Express API connectivity end to end."
          />
          <ApiStatusIndicator />
        </Container>
      </main>

      <footer className="bg-surface-deep text-surface-deep-foreground">
        <Container className="flex flex-col gap-2 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold">Pitchora</span>
          <span className="text-surface-deep-foreground/75">
            Find your turf. Book your hour. Play your game.
          </span>
        </Container>
      </footer>
    </div>
  );
}
