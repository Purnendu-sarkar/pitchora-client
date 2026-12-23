"use client";

import { useState } from "react";
import { PaymentTable } from "@/components/payment/payment-table";
import { PageHeader } from "@/components/shared/page-header";
import { useMyPayments } from "@/hooks/use-payments";

export default function PlayerPaymentsPage() {
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch, isFetching } =
    useMyPayments({ page, limit: 10 });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Player Workspace"
        title="My Payments"
        description="Review your payment attempts and download PDF invoices for paid bookings."
      />

      <PaymentTable
        payments={data?.data ?? []}
        viewerRole="PLAYER"
        isPending={isPending}
        isError={isError}
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
        meta={data?.meta}
        onPageChange={setPage}
        emptyDescription="Your SSLCommerz payment history will appear here once you pay for an approved booking."
      />
    </div>
  );
}
