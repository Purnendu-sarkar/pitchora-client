"use client";

import { CheckCircle2, Wallet } from "lucide-react";
import { useState } from "react";
import { StatCard } from "@/components/dashboard/stat-card";
import { PaymentTable } from "@/components/payment/payment-table";
import { PageHeader } from "@/components/shared/page-header";
import { useOwnerPayments } from "@/hooks/use-payments";
import { formatTaka } from "@/lib/format";

export default function OwnerPaymentsPage() {
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch, isFetching } =
    useOwnerPayments({ page, limit: 10 });

  const payments = data?.data.payments ?? [];
  const summary = data?.data.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Owner Workspace"
        title="Payments & Earnings"
        description="Track verified player payments across your turf listings."
      />

      {summary ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            label="Total Earned"
            value={formatTaka(summary.totalEarned)}
            icon={Wallet}
            tone="lime"
          />
          <StatCard
            label="Successful Payments"
            value={summary.successCount}
            icon={CheckCircle2}
            tone="blue"
          />
        </div>
      ) : null}

      <PaymentTable
        payments={payments}
        viewerRole="TURF_OWNER"
        isPending={isPending}
        isError={isError}
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
        meta={data?.meta}
        onPageChange={setPage}
        emptyDescription="Verified payments from bookings on your turfs will appear here."
      />
    </div>
  );
}
