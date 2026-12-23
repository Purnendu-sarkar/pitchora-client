"use client";

import { CreditCard, Download } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  onPageChange: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

function PaymentTableSkeleton() {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 py-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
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
  if (isPending) {
    return <PaymentTableSkeleton />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load payments"
        message={
          error instanceof Error ? error.message : "Failed to fetch payments."
        }
        onRetry={onRetry}
        isRetrying={isFetching}
      />
    );
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={<CreditCard className="size-5" />}
        title={emptyTitle}
        description={emptyDescription}
        action={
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
      />
    );
  }

  const showPlayerCol = viewerRole !== "PLAYER";

  return (
    <div className="space-y-4">
      {/* Desktop table */}
      <div className="hidden rounded-xl border border-border bg-card lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Transaction ID</TableHead>
              <TableHead>Turf &amp; Slot</TableHead>
              {showPlayerCol ? <TableHead>Player</TableHead> : null}
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Invoice</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="font-mono text-xs">
                  {payment.transactionId}
                </TableCell>
                <TableCell className="whitespace-normal">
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
                </TableCell>
                {showPlayerCol ? (
                  <TableCell className="whitespace-normal">
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">
                        {payment.booking.player?.name ?? "—"}
                      </p>
                      {viewerRole === "ADMIN" &&
                      payment.booking.player?.email ? (
                        <p className="text-xs text-muted-foreground">
                          {payment.booking.player.email}
                        </p>
                      ) : null}
                    </div>
                  </TableCell>
                ) : null}
                <TableCell className="font-semibold">
                  {formatTaka(payment.amount)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={payment.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDate(payment.paidAt ?? payment.createdAt)}
                </TableCell>
                <TableCell className="text-right">
                  {payment.status === "SUCCESS" &&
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
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile/tablet cards */}
      <div className="grid grid-cols-1 gap-3 lg:hidden">
        {payments.map((payment) => (
          <Card key={payment.id} className="border border-border shadow-none">
            <CardContent className="space-y-2.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-mono text-xs text-muted-foreground">
                    {payment.transactionId}
                  </p>
                  <p className="font-semibold text-foreground">
                    {payment.booking.turf.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(payment.booking.bookingDate)} ·{" "}
                    {formatSlotRange(
                      payment.booking.startHour,
                      payment.booking.endHour,
                    )}
                  </p>
                  {showPlayerCol && payment.booking.player ? (
                    <p className="text-xs text-muted-foreground">
                      Player: {payment.booking.player.name}
                      {viewerRole === "ADMIN" && payment.booking.player.email
                        ? ` (${payment.booking.player.email})`
                        : ""}
                    </p>
                  ) : null}
                </div>
                <StatusBadge status={payment.status} />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-2.5">
                <div>
                  <span className="font-bold text-foreground">
                    {formatTaka(payment.amount)}
                  </span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {formatDate(payment.paidAt ?? payment.createdAt)}
                  </span>
                </div>

                {payment.status === "SUCCESS" &&
                payment.booking.paymentStatus === "PAID" ? (
                  <a
                    href={getInvoiceDownloadUrl(payment.bookingId)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "xs" }),
                      "gap-1",
                    )}
                  >
                    <Download className="size-3" />
                    Invoice
                  </a>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {meta ? (
        <PaginationControls meta={meta} onPageChange={onPageChange} />
      ) : null}
    </div>
  );
}
