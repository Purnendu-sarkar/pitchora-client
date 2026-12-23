import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { TurfsCatalog } from "@/components/turf/turfs-catalog";

export default function TurfsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-10 sm:py-12">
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
