import { ArrowRight, CalendarCheck, Compass, Trophy } from "lucide-react";
import Link from "next/link";
import { FeaturedTurfs } from "@/components/home/featured-turfs";
import { HeroSearchForm } from "@/components/home/hero-search-form";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find",
    description: "Filter Dhaka turfs by area, sport, price, and ratings.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Book a slot",
    description: "Pick your hour with server-enforced no-double-booking locks.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Play",
    description: "Show up on the pitch with your confirmed slot ready.",
    icon: Trophy,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <section className="border-b border-white/10 bg-surface-deep text-surface-deep-foreground">
        <Container className="py-14 sm:py-20">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
              <span className="size-1.5 rounded-full bg-lime" />
              Find your turf. Book your hour. Play your game.
            </span>

            <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
              Reserve your next pitch without phone tag or double bookings.
            </h1>

            <HeroSearchForm />

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "h-9 px-4 font-semibold",
                )}
              >
                Browse all turfs
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-9 border-white/25 bg-transparent px-4 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
                )}
              >
                List your turf
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <main className="flex-1">
        <section className="py-12 sm:py-16">
          <Container className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading
                eyebrow="Featured Venues"
                title="Approved turfs ready for kickoff"
                description="Live verified pitches across Dhaka, pulled directly from the Pitchora directory."
              />
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "w-fit gap-1.5 font-semibold",
                )}
              >
                View all turfs
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <FeaturedTurfs />
          </Container>
        </section>

        <section className="border-t border-border bg-card py-12 sm:py-16">
          <Container className="space-y-8">
            <SectionHeading
              eyebrow="How It Works"
              title="From search to kickoff in three steps"
            />
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {HOW_IT_WORKS.map(({ step, title, description, icon: Icon }) => (
                <div
                  key={step}
                  className="rounded-xl border border-border bg-background p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4.5" />
                    </span>
                    <span className="text-xs font-bold tracking-wider text-muted-foreground">
                      {step}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              ))}
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
