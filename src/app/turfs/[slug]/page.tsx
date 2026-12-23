import { Container } from "@/components/shared/container";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { TurfDetailView } from "@/components/turf/turf-detail-view";

export default async function TurfDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 sm:py-12">
        <Container>
          <TurfDetailView slug={slug} />
        </Container>
      </main>
      <SiteFooter />
    </div>
  );
}
