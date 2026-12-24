"use client";

import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CircleDot,
  Compass,
  Feather,
  Layers,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { HeroSearchForm } from "@/components/home/hero-search-form";
import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Eyebrow } from "@/components/shared/eyebrow";
import { TurfCard, TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { useTurfReviews } from "@/hooks/use-reviews";
import { useTurfs } from "@/hooks/use-turfs";
import { cn } from "@/lib/utils";
import { roleHomePath } from "@/types/auth";
import { BANGLADESH_DISTRICTS, type SportType } from "@/types/turf";

const HERO_IMAGE_URL =
  "https://images.pexels.com/photos/1646735/pexels-photo-1646735.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";
const HOW_IT_WORKS_IMAGE_URL =
  "https://images.pexels.com/photos/33210166/pexels-photo-33210166.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

const SPORT_CATEGORIES: Array<{
  sport: SportType;
  label: string;
  tagline: string;
  icon: LucideIcon;
}> = [
  {
    sport: "FOOTBALL",
    label: "Football",
    tagline: "5v5, 7v7 & 8v8 floodlit pitches",
    icon: Trophy,
  },
  {
    sport: "CRICKET",
    label: "Cricket",
    tagline: "Box cricket nets & turf wickets",
    icon: CircleDot,
  },
  {
    sport: "BADMINTON",
    label: "Badminton",
    tagline: "Indoor synthetic & wooden courts",
    icon: Feather,
  },
  {
    sport: "MULTI_SPORT",
    label: "Multi-sport",
    tagline: "Flexible arenas for mixed sessions",
    icon: Layers,
  },
];

const HOW_STEPS = [
  {
    step: "01",
    title: "Search your way",
    description:
      "Filter approved Dhaka venues by sport, area, hourly price, and verified ratings.",
  },
  {
    step: "02",
    title: "Pick your hour",
    description:
      "View live Asia/Dhaka slot availability locked in PostgreSQL so two teams never collide.",
  },
  {
    step: "03",
    title: "Approve & pay online",
    description:
      "Once the venue owner approves your request, pay via SSLCommerz within the 30-min hold.",
  },
] as const;

export function HomeShowcase() {
  const { user, isLoading: authLoading } = useAuth();
  const { data, isPending, isError, error, refetch, isFetching } = useTurfs({
    limit: 50,
    sort: "newest",
  });

  const allTurfs = useMemo(() => data?.data ?? [], [data?.data]);
  const totalApproved = data?.meta?.total ?? null;
  const featuredTurfs = useMemo(() => allTurfs.slice(0, 3), [allTurfs]);

  const sportCounts = useMemo(() => {
    const counts: Record<SportType, number> = {
      FOOTBALL: 0,
      CRICKET: 0,
      BADMINTON: 0,
      MULTI_SPORT: 0,
    };
    for (const turf of allTurfs) {
      counts[turf.sportType] = (counts[turf.sportType] ?? 0) + 1;
    }
    return counts;
  }, [allTurfs]);

  const topRatedTurf = useMemo(() => {
    const rated = allTurfs.filter(
      (t) => t.avgRating !== null && t.reviewCount > 0,
    );
    if (rated.length === 0) return allTurfs[0] ?? null;
    return [...rated].sort(
      (a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0),
    )[0]!;
  }, [allTurfs]);

  // Pull one genuine seeded review from the top reviewed turf if available
  const reviewTurfSlug =
    topRatedTurf && topRatedTurf.reviewCount > 0 ? topRatedTurf.slug : "";
  const { data: reviewData } = useTurfReviews(reviewTurfSlug, {
    page: 1,
    limit: 3,
  });
  const realQuoteReview = useMemo(() => {
    const items = reviewData?.items ?? [];
    return items.find((item) => Boolean(item.comment && item.comment.trim()));
  }, [reviewData?.items]);

  return (
    <main className="flex-1">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="diagonal-sweep-sage pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] bg-secondary/80 lg:block"
        />

        <Container className="relative py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left copy */}
            <div className="animate-fade-up space-y-6 lg:col-span-6">
              <Eyebrow>The simpler way to play</Eyebrow>

              <h1 className="font-serif text-4xl leading-[1.03] font-semibold tracking-tight text-primary sm:text-5xl lg:text-6xl">
                Make time
                <span className="block italic text-olive">
                  for the game.
                </span>
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Discover and book approved sports turfs across Dhaka by the
                hour. Live availability, owner approval, and verified online
                checkout—zero double bookings.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/turfs"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground shadow-xs hover:bg-lime/90",
                  )}
                >
                  Find a venue
                  <ArrowUpRight className="size-4" />
                </Link>
                <Link
                  href="/how-it-works"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-xl border-border bg-card px-5 font-semibold text-foreground hover:bg-secondary",
                  )}
                >
                  See how it works
                </Link>
              </div>

              <HeroSearchForm />

              <p className="text-xs font-medium text-muted-foreground">
                {totalApproved !== null
                  ? `${totalApproved} approved Dhaka ${totalApproved === 1 ? "venue" : "venues"} · Booked by the hour in Asia/Dhaka time`
                  : "Dhaka venues, booked by the hour in Asia/Dhaka time"}
              </p>
            </div>

            {/* Right tilted hero card + floating frosted chips */}
            <div className="animate-fade-up-delay-1 relative lg:col-span-6">
              <div className="relative mx-auto max-w-lg lg:rotate-1">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-surface-deep shadow-[0_24px_60px_-24px_rgba(20,54,43,0.45)]">
                  <Image
                    src={HERO_IMAGE_URL}
                    alt="Football players on a floodlit green turf"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-deep/70 via-surface-deep/10 to-transparent" />
                </div>

                {/* Top-left floating chip */}
                <div className="absolute top-4 left-4 flex items-center gap-2 rounded-2xl border border-white/25 bg-card/90 px-3.5 py-2 text-xs shadow-md backdrop-blur-md">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-lime text-lime-foreground">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">
                      No double bookings
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Slot-locked in PostgreSQL
                    </p>
                  </div>
                </div>

                {/* Bottom-right floating chip with real rating/venue data */}
                <div className="absolute right-4 -bottom-4 flex items-center gap-2.5 rounded-2xl border border-white/25 bg-cream/95 px-4 py-2.5 text-xs shadow-lg backdrop-blur-md sm:right-6">
                  <span className="flex size-8 items-center justify-center rounded-xl bg-primary text-lime">
                    {topRatedTurf?.avgRating ? (
                      <Star className="size-4 fill-lime text-lime" />
                    ) : (
                      <CalendarCheck className="size-4" />
                    )}
                  </span>
                  <div>
                    {topRatedTurf?.avgRating ? (
                      <>
                        <p className="font-bold text-foreground">
                          {topRatedTurf.avgRating.toFixed(1)} / 5 (
                          {topRatedTurf.reviewCount}{" "}
                          {topRatedTurf.reviewCount === 1
                            ? "review"
                            : "reviews"}
                          )
                        </p>
                        <p className="max-w-44 truncate text-[11px] text-muted-foreground">
                          {topRatedTurf.name}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-bold text-foreground">
                          Hourly slot discovery
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Verified SSLCommerz checkout
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* TRUST STRIP (Bangladesh District TV-Ticker Marquee) */}
      <section className="overflow-hidden border-b border-border bg-cream/80 py-4">
        <Container className="flex flex-col gap-2.5 text-xs sm:flex-row sm:items-center sm:gap-5">
          <span className="shrink-0 font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Serving players across Bangladesh
          </span>
          <div className="ticker-wrap relative min-w-0 flex-1 overflow-hidden py-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-cream to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-cream to-transparent"
            />
            <div className="animate-district-ticker">
              <div className="flex shrink-0 items-center gap-6 pr-6 font-serif text-sm font-medium text-primary">
                {BANGLADESH_DISTRICTS.map((district) => (
                  <Link
                    key={district}
                    href={`/turfs?area=${encodeURIComponent(district)}`}
                    className="whitespace-nowrap transition-colors hover:text-olive"
                  >
                    {district}
                    <span
                      aria-hidden="true"
                      className="ml-6 text-border"
                    >
                      ·
                    </span>
                  </Link>
                ))}
              </div>
              <div
                aria-hidden="true"
                className="ticker-duplicate-track flex shrink-0 items-center gap-6 pr-6 font-serif text-sm font-medium text-primary"
              >
                {BANGLADESH_DISTRICTS.map((district) => (
                  <Link
                    key={`dup-${district}`}
                    href={`/turfs?area=${encodeURIComponent(district)}`}
                    tabIndex={-1}
                    className="whitespace-nowrap transition-colors hover:text-olive"
                  >
                    {district}
                    <span
                      aria-hidden="true"
                      className="ml-6 text-border"
                    >
                      ·
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* PICK YOUR PLAY (Real SportType categories + real counts) */}
      <section className="bg-background py-14 sm:py-16">
        <Container className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <Eyebrow>Pick your play</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Something for{" "}
                <span className="italic text-olive">every game.</span>
              </h2>
            </div>
            <Link
              href="/turfs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-olive"
            >
              Explore all
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SPORT_CATEGORIES.map(({ sport, label, tagline, icon: Icon }) => {
              const count = sportCounts[sport];
              return (
                <Link
                  key={sport}
                  href={`/turfs?sportType=${sport}`}
                  className="group rounded-2xl border border-border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-lime group-hover:text-lime-foreground">
                      <Icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                  </div>
                  <div className="mt-4 space-y-1">
                    <h3 className="font-serif text-lg font-semibold text-foreground">
                      {label}
                    </h3>
                    <p className="text-xs text-muted-foreground">{tagline}</p>
                  </div>
                  {!isPending && count > 0 ? (
                    <p className="mt-3 text-xs font-semibold text-primary">
                      {count} {count === 1 ? "venue" : "venues"}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* FEATURED VENUES */}
      <section className="border-y border-border bg-cream/60 py-14 sm:py-18">
        <Container className="space-y-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <Eyebrow>Venues worth playing at</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
                Your next{" "}
                <span className="italic text-olive">favorite place.</span>
              </h2>
            </div>
            <Link
              href="/turfs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-olive"
            >
              View all venues
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {isPending ? (
            <TurfCardGridSkeleton count={3} />
          ) : isError ? (
            <ErrorState
              title="Could not load featured turfs"
              message={
                error instanceof Error
                  ? error.message
                  : "Failed to load turfs."
              }
              onRetry={() => void refetch()}
              isRetrying={isFetching}
            />
          ) : featuredTurfs.length === 0 ? (
            <EmptyState
              icon={<Compass className="size-5" />}
              title="No approved turfs yet"
              description="Approved venues will appear here as soon as owners list them."
              action={
                authLoading ? (
                  <Skeleton className="h-9 w-32 rounded-xl" />
                ) : user ? (
                  <Link
                    href={
                      user.role === "TURF_OWNER"
                        ? "/dashboard/owner/turfs/new"
                        : user.role === "ADMIN"
                          ? "/dashboard/admin/turfs"
                          : "/turfs"
                    }
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "rounded-xl",
                    )}
                  >
                    {user.role === "TURF_OWNER"
                      ? "Add a turf"
                      : user.role === "ADMIN"
                        ? "Turf approvals"
                        : "Browse venues"}
                  </Link>
                ) : (
                  <Link
                    href="/register"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "rounded-xl",
                    )}
                  >
                    List your turf
                  </Link>
                )
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTurfs.map((turf) => (
                <TurfCard key={turf.id} turf={turf} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* HOW IT WORKS DARK BAND */}
      <section className="bg-surface-deep py-16 text-surface-deep-foreground sm:py-20">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <Eyebrow tone="inverse">No friction, just action</Eyebrow>
              <h2 className="font-serif text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
                From “where should we play?” to{" "}
                <span className="italic text-lime">“see you there.”</span>
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-surface-deep-foreground/75 sm:text-base">
                Every slot passes through real database locks and server-verified
                payment—so your squad spends less time coordinating and more
                time on the turf.
              </p>

              <div className="space-y-4 pt-2">
                {HOW_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <span className="font-serif text-lg font-semibold text-lime">
                      {item.step}
                    </span>
                    <div className="space-y-0.5">
                      <h3 className="text-sm font-semibold text-surface-deep-foreground">
                        {item.title}
                      </h3>
                      <p className="text-xs leading-relaxed text-surface-deep-foreground/75">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                href="/how-it-works"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-1.5 rounded-xl bg-lime px-5 font-semibold text-lime-foreground hover:bg-lime/90",
                )}
              >
                How Pitchora works
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 bg-primary shadow-2xl">
                <Image
                  src={HOW_IT_WORKS_IMAGE_URL}
                  alt="Players competing on a green turf pitch"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-surface-deep/55 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* REAL REVIEW / BRAND QUOTE */}
      <section className="bg-cream py-16 sm:py-20">
        <Container className="max-w-3xl text-center space-y-5">
          <div className="flex justify-center">
            <Eyebrow>
              {realQuoteReview ? "Player stories" : "The Pitchora way"}
            </Eyebrow>
          </div>
          <blockquote className="font-serif text-2xl leading-snug font-medium tracking-tight text-primary sm:text-3xl">
            {realQuoteReview
              ? `“${realQuoteReview.comment}”`
              : "“Pitchora replaces endless group-chat phone calls with live slots, owner confirmation, and verified online booking.”"}
          </blockquote>
          <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-olive" />
            {realQuoteReview ? (
              <span>
                <strong className="font-semibold text-foreground">
                  {realQuoteReview.player.name}
                </strong>{" "}
                · Verified player at {topRatedTurf?.name} ({realQuoteReview.rating}
                /5)
              </span>
            ) : (
              <span>Smart Turf Booking · Built for Dhaka squads &amp; venues</span>
            )}
          </div>
        </Container>
      </section>

      {/* FINAL CTA */}
      <section className="border-t border-border bg-background py-14 sm:py-16">
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-surface-deep px-6 py-10 text-surface-deep-foreground sm:px-12 sm:py-12 md:flex-row md:items-center">
            <div className="space-y-2">
              <Eyebrow tone="inverse">Ready when you are</Eyebrow>
              <h2 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
                Your next game{" "}
                <span className="italic text-lime">starts here.</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/turfs"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
                )}
              >
                Find your venue
                <ArrowUpRight className="size-4" />
              </Link>
              {authLoading ? (
                <Skeleton className="h-11 w-36 rounded-xl bg-white/15" />
              ) : user ? (
                <Link
                  href={roleHomePath(user.role)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
                  )}
                >
                  Go to dashboard
                </Link>
              ) : (
                <Link
                  href="/owners"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
                  )}
                >
                  List your turf
                </Link>
              )}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
