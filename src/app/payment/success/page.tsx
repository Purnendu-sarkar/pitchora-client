import { Suspense } from "react";
import { PaymentResultView } from "@/components/payment/payment-result-view";
import { Container } from "@/components/shared/container";
import { LoadingState } from "@/components/shared/loading-state";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <Container className="max-w-xl py-12">
              <LoadingState rows={4} />
            </Container>
          }
        >
          <PaymentResultView variant="success" />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
