import {
  ArrowUpRight,
  CalendarCheck,
  CreditCard,
  FileText,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HERO_IMAGE_URL =
  "https://images.pexels.com/photos/33210166/pexels-photo-33210166.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

const THREE_STEPS = [
  {
    step: "01",
    title: "Tell us your game",
    description:
      "Search approved Dhaka turfs by area, sport type, hourly price range, and sort order.",
    icon: Search,
  },
  {
    step: "02",
    title: "Pick an available hour",
    description:
      "Inspect live Asia/Dhaka availability slots and submit a booking request. An active database slotKey reserves your hour immediately.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Approve, pay & play",
    description:
      "Once the venue owner approves, complete SSLCommerz checkout inside the 30-minute hold window, download your PDF invoice, and hit the pitch.",
    icon: CreditCard,
  },
] as const;

const GUARANTEES = [
  {
    title: "Database-level slot locks",
    description:
      "Active bookings hold a unique slotKey in PostgreSQL, eliminating double bookings even when two squads request at once.",
    icon: Lock,
  },
  {
    title: "Server-verified payments",
    description:
      "Bookings move to Confirmed + Paid only after Pitchora verifies val_id, transaction ID, and amount against SSLCommerz.",
    icon: ShieldCheck,
  },
  {
    title: "Instant PDF invoices",
    description:
      "Every paid booking gets a downloadable PDF receipt right inside Player Bookings and Payment History.",
    icon: FileText,
  },
] as const;

export default function HowItWorksPage() {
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
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <Eyebrow tone="inverse">It’s really this simple</Eyebrow>
              <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
                More time{" "}
                <span className="italic text-lime">on the court.</span>
              </h1>
              <p className="max-w-lg text-sm leading-relaxed text-surface-deep-foreground/75 sm:text-base">
                We built Pitchora so getting your squad on the turf takes two
                minutes—no phone tag, no double-booked slots, and no payment
                guesswork.
              </p>
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
                )}
              >
                Explore venues
                <ArrowUpRight className="size-4" />
              </Link>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/15 bg-primary shadow-2xl">
                <Image
                  src={HERO_IMAGE_URL}
                  alt="Players on an evening sports turf"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-deep/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 rounded-xl border border-white/20 bg-surface-deep/80 px-3.5 py-2 text-xs font-semibold tracking-wider text-lime uppercase backdrop-blur-xs">
                  No drama · Just play
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <main className="flex-1">
        {/* Three steps */}
        <section className="py-14 sm:py-18">
          <Container className="space-y-10">
            <div className="max-w-xl space-y-2">
              <Eyebrow>Three steps</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                The easy way{" "}
                <span className="italic text-olive">to play more.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {THREE_STEPS.map(({ step, title, description, icon: Icon }) => (
                <div
                  key={step}
                  className="rounded-2xl border border-border bg-card p-6 space-y-4 shadow-[0_6px_24px_-14px_rgba(20,54,43,0.14)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-serif text-xl font-semibold text-olive">
                      {step}
                    </span>
                  </div>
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

        {/* Guarantees */}
        <section className="border-y border-border bg-cream py-14 sm:py-16">
          <Container className="space-y-8">
            <div className="max-w-xl space-y-2">
              <Eyebrow>How slots stay reliable</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary">
                Built around real{" "}
                <span className="italic text-olive">booking rules.</span>
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {GUARANTEES.map(({ title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border bg-card p-6 space-y-3"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-lime">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-foreground">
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

        {/* Quote band CTA */}
        <section className="py-14 sm:py-18">
          <Container className="max-w-3xl text-center space-y-6">
            <div className="flex justify-center">
              <Eyebrow>Made for players</Eyebrow>
            </div>
            <h2 className="font-serif text-3xl leading-snug font-semibold tracking-tight text-primary sm:text-4xl">
              “The best plan is the one that gets you playing.”
            </h2>
            <div className="flex justify-center gap-3">
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
                )}
              >
                Find a venue
                <ArrowUpRight className="size-4" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl border-border bg-card px-5 font-semibold",
                )}
              >
                Create account
              </Link>
            </div>
          </Container>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
