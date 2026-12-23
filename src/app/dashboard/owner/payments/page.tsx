"use client";

import { CheckCircle2, Wallet } from "lucide-react";
import { useState } from "react";
import { PaymentTable } from "@/components/payment/payment-table";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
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
          <Card className="border border-border shadow-none">
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Wallet className="size-5" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Total Earned
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatTaka(summary.totalEarned)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border shadow-none">
            <CardContent className="flex items-center gap-3.5 p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CheckCircle2 className="size-5" />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Successful Payments
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {summary.successCount}
                </p>
              </div>
            </CardContent>
          </Card>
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
