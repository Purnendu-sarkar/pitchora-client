import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { Eyebrow } from "@/components/shared/eyebrow";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { TurfsCatalog } from "@/components/turf/turfs-catalog";

export default function TurfsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      {/* Dark-green header band */}
      <section className="relative overflow-hidden bg-surface-deep pt-12 pb-20 text-surface-deep-foreground sm:pt-14 sm:pb-24">
        <div
          aria-hidden="true"
          className="diagonal-sweep-sage pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-white/[0.04] lg:block"
        />
        <Container className="relative space-y-3">
          <Eyebrow tone="inverse">Find your playground</Eyebrow>
          <h1 className="font-serif text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl">
            Good games{" "}
            <span className="italic text-lime">start here.</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-surface-deep-foreground/75 sm:text-base">
            Browse verified pitches and courts across Dhaka. Filter by area,
            sport, price, and sort order—every count below is live from the
            database.
          </p>
        </Container>
      </section>

      <main className="relative z-10 -mt-10 flex-1 pb-16 sm:-mt-12">
        <Container>
          <Suspense fallback={<TurfCardGridSkeleton count={6} />}>
            <TurfsCatalog />
          </Suspense>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}
