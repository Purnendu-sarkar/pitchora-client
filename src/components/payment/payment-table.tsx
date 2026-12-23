"use client";

import { CreditCard, Download } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import {
  DataTable,
  type DataTableColumn,
} from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatDate, formatSlotRange, formatTaka } from "@/lib/format";
import { getInvoiceDownloadUrl } from "@/lib/payment-api";
import { cn } from "@/lib/utils";
import type { PaymentRecord } from "@/types/payment";
import type { PaginationMeta } from "@/types/turf";

interface PaymentTableProps {
  payments: PaymentRecord[];
  viewerRole: "PLAYER" | "TURF_OWNER" | "ADMIN";
  isPending: boolean;
  isError: boolean;
  error: unknown;
  isFetching: boolean;
  onRetry: () => void;
  meta?: PaginationMeta;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

export function PaymentTable({
  payments,
  viewerRole,
  isPending,
  isError,
  error,
  isFetching,
  onRetry,
  meta,
  onPageChange,
  emptyTitle = "No payment records",
  emptyDescription = "Payment attempts and verified transactions will appear here.",
  onClearFilters,
}: PaymentTableProps) {
  const columns = useMemo<DataTableColumn<PaymentRecord>[]>(() => {
    const base: DataTableColumn<PaymentRecord>[] = [
      {
        id: "transactionId",
        header: "Transaction ID",
        sortable: true,
        sortValue: (row) => row.transactionId,
        cellClassName: "font-mono text-xs",
        cell: (payment) => payment.transactionId,
      },
      {
        id: "turf",
        header: "Turf & Slot",
        cellClassName: "min-w-44 whitespace-normal",
        cell: (payment) => (
          <div className="space-y-0.5">
            <Link
              href={`/turfs/${payment.booking.turf.slug}`}
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              {payment.booking.turf.name}
            </Link>
            <p className="text-xs text-muted-foreground">
              {formatDate(payment.booking.bookingDate)} ·{" "}
              {formatSlotRange(
                payment.booking.startHour,
                payment.booking.endHour,
              )}
            </p>
          </div>
        ),
      },
    ];

    if (viewerRole !== "PLAYER") {
      base.push({
        id: "player",
        header: "Player",
        cellClassName: "min-w-36 whitespace-normal",
        cell: (payment) => (
          <div className="space-y-0.5">
            <p className="font-medium text-foreground">
              {payment.booking.player?.name ?? "—"}
            </p>
            {viewerRole === "ADMIN" && payment.booking.player?.email ? (
              <p className="text-xs text-muted-foreground">
                {payment.booking.player.email}
              </p>
            ) : null}
          </div>
        ),
      });
    }

    base.push(
      {
        id: "amount",
        header: "Amount",
        sortable: true,
        sortValue: (row) => row.amount,
        cellClassName: "font-semibold",
        cell: (payment) => formatTaka(payment.amount),
      },
      {
        id: "status",
        header: "Status",
        cell: (payment) => <StatusBadge status={payment.status} />,
      },
      {
        id: "date",
        header: "Date",
        sortable: true,
        sortValue: (row) =>
          new Date(row.paidAt ?? row.createdAt).getTime(),
        cellClassName: "text-muted-foreground",
        cell: (payment) => formatDate(payment.paidAt ?? payment.createdAt),
      },
      {
        id: "invoice",
        header: "Invoice",
        headerClassName: "text-right",
        cellClassName: "text-right",
        cell: (payment) =>
          payment.status === "SUCCESS" &&
          payment.booking.paymentStatus === "PAID" ? (
            <a
              href={getInvoiceDownloadUrl(payment.bookingId)}
              className={cn(
                buttonVariants({ variant: "outline", size: "xs" }),
                "gap-1",
              )}
            >
              <Download className="size-3" />
              PDF
            </a>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
    );

    return base;
  }, [viewerRole]);

  return (
    <DataTable
      data={payments}
      columns={columns}
      getRowKey={(row) => row.id}
      isPending={isPending}
      isError={isError}
      error={error}
      isFetching={isFetching}
      onRetry={onRetry}
      errorTitle="Could not load payments"
      meta={meta}
      onPageChange={onPageChange}
      emptyIcon={<CreditCard className="size-5" />}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      emptyAction={
        onClearFilters ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearFilters}
          >
            Reset filters
          </Button>
        ) : undefined
      }
      skeletonRows={4}
    />
  );
}
