"use client";

import { CheckCircle2, Search, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { PaymentTable } from "@/components/payment/payment-table";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminPayments } from "@/hooks/use-payments";
import { formatTaka } from "@/lib/format";
import type { PaymentAttemptStatus } from "@/types/payment";

type StatusFilter = "ALL" | PaymentAttemptStatus;

const PAYMENT_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "SUCCESS", label: "Success" },
  { value: "INITIATED", label: "Initiated" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function AdminPaymentsPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdminPayments({
      status: statusFilter === "ALL" ? undefined : statusFilter,
      search: debouncedSearch || undefined,
      page,
      limit: 10,
    });

  const payments = data?.data.payments ?? [];
  const summary = data?.data.summary;
  const hasFilters = statusFilter !== "ALL" || Boolean(debouncedSearch);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Oversight"
        title="All Payments"
        description="Audit SSLCommerz payment attempts, search by transaction ID or player email, and download invoices."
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
                  Verified Volume
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {formatTaka(summary.totalAmount)}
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
                  Successful Transactions
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {summary.successCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value as StatusFilter);
            setPage(1);
          }}
        >
          <TabsList className="h-auto flex-wrap">
            {PAYMENT_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search transaction ID or email..."
            aria-label="Search payments"
            className="h-9 bg-card pl-9"
          />
        </div>
      </div>

      <PaymentTable
        payments={payments}
        viewerRole="ADMIN"
        isPending={isPending}
        isError={isError}
        error={error}
        isFetching={isFetching}
        onRetry={() => void refetch()}
        meta={data?.meta}
        onPageChange={setPage}
        emptyDescription={
          hasFilters
            ? "No payments match your search or status filter."
            : "No payment records yet."
        }
        onClearFilters={
          hasFilters
            ? () => {
                setStatusFilter("ALL");
                setSearchInput("");
                setDebouncedSearch("");
                setPage(1);
              }
            : undefined
        }
      />
    </div>
  );
}
