import {
  ArrowUpRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ImagePlus,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const OWNER_FEATURES = [
  {
    title: "Fill your calendar",
    description:
      "Publish approved Dhaka turfs with clear hourly pricing and operating hours so squads discover open slots without calling.",
    icon: CalendarClock,
  },
  {
    title: "Control every booking",
    description:
      "Review incoming slot requests in one queue, approve with a 30-minute payment window, or reject with a reason.",
    icon: ShieldCheck,
  },
  {
    title: "Know your numbers",
    description:
      "Track verified SSLCommerz payouts, top-performing venues, and 7-day revenue charts directly inside your Owner Dashboard.",
    icon: BarChart3,
  },
] as const;

const WORKSPACE_HIGHLIGHTS = [
  {
    label: "Turf CRUD & Gallery",
    detail: "Up to 8 Cloudinary photos per venue + amenity tags",
    icon: ImagePlus,
  },
  {
    label: "Approval-first flow",
    detail: "Players pay online only after you approve the slot",
    icon: CheckCircle2,
  },
  {
    label: "Live payout ledger",
    detail: "Verified SUCCESS transactions & downloadable booking invoices",
    icon: BarChart3,
  },
] as const;

export default function OwnersPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Dark hero */}
      <section className="relative overflow-hidden bg-surface-deep py-14 text-surface-deep-foreground sm:py-20">
        <div
          aria-hidden="true"
          className="diagonal-sweep-sage pointer-events-none absolute inset-y-0 right-0 hidden w-2/5 bg-white/[0.04] lg:block"
        />
        <Container className="relative">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <Eyebrow tone="inverse">
                For the people who make play possible
              </Eyebrow>
              <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
                Turn your space{" "}
                <span className="italic text-lime">into more games.</span>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-surface-deep-foreground/75 sm:text-base">
                Pitchora gives Dhaka venue owners one workspace to list turfs,
                approve hourly bookings, and track verified SSLCommerz
                payments—no spreadsheet juggling.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register?role=TURF_OWNER"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
                  )}
                >
                  List your venue
                  <ArrowUpRight className="size-4" />
                </Link>
                <Link
                  href="/login"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
                  )}
                >
                  Owner sign in
                </Link>
              </div>
            </div>

            {/* Honest owner workspace preview card (zero invented metrics) */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between border-b border-white/15 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lime">
                      Owner Dashboard
                    </p>
                    <p className="font-serif text-xl font-semibold">
                      Built for Dhaka turf teams
                    </p>
                  </div>
                  <span className="rounded-full bg-lime px-3 py-1 text-xs font-semibold text-lime-foreground">
                    Role: Turf Owner
                  </span>
                </div>

                <div className="space-y-3">
                  {WORKSPACE_HIGHLIGHTS.map(({ label, detail, icon: Icon }) => (
                    <div
                      key={label}
                      className="flex items-start gap-3 rounded-2xl border border-white/10 bg-surface-deep/65 p-3.5"
                    >
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-lime/15 text-lime">
                        <Icon className="size-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-surface-deep-foreground">
                          {label}
                        </p>
                        <p className="text-xs text-surface-deep-foreground/75">
                          {detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <main className="flex-1">
        {/* Benefit cards */}
        <section className="py-14 sm:py-18">
          <Container className="space-y-10">
            <div className="max-w-xl space-y-2">
              <Eyebrow>A better way to run your venue</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Your venue.{" "}
                <span className="italic text-olive">Working smarter.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {OWNER_FEATURES.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border bg-card p-6 space-y-3 shadow-[0_6px_24px_-14px_rgba(20,54,43,0.14)]"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="font-serif text-xl font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </Container>
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-border bg-cream py-14 sm:py-16">
          <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <Eyebrow>Host with Pitchora</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Ready to play{" "}
                <span className="italic text-olive">a bigger game?</span>
              </h2>
            </div>
            <Link
              href="/register?role=TURF_OWNER"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 gap-1.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90",
              )}
            >
              Get started
              <ArrowUpRight className="size-4" />
            </Link>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
