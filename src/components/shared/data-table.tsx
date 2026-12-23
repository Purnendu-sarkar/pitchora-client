"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { PaginationMeta } from "@/types/turf";

export interface DataTableColumn<TData> {
  id: string;
  header: string;
  cell: (row: TData) => ReactNode;
  sortable?: boolean;
  sortValue?: (row: TData) => string | number;
  headerClassName?: string;
  cellClassName?: string;
}

interface DataTableProps<TData> {
  data: TData[];
  columns: DataTableColumn<TData>[];
  getRowKey: (row: TData) => string;
  isPending?: boolean;
  isError?: boolean;
  error?: unknown;
  isFetching?: boolean;
  onRetry?: () => void;
  errorTitle?: string;
  meta?: PaginationMeta;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
  skeletonRows?: number;
}

function DataTableSkeleton({
  rows,
  columnsCount,
}: {
  rows: number;
  columnsCount: number;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.12)]">
      <div className="divide-y divide-border/70 p-4">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center justify-between gap-4 py-3 first:pt-1 last:pb-1"
          >
            {Array.from({ length: Math.min(columnsCount, 4) }).map(
              (__, colIndex) => (
                <Skeleton
                  key={colIndex}
                  className={cn(
                    "h-4",
                    colIndex === 0 ? "w-36" : colIndex === 1 ? "w-28" : "w-20",
                  )}
                />
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DataTable<TData>({
  data,
  columns,
  getRowKey,
  isPending = false,
  isError = false,
  error,
  isFetching = false,
  onRetry,
  errorTitle = "Could not load records",
  meta,
  onPageChange,
  emptyTitle = "No records found",
  emptyDescription = "Records matching your current view will appear here.",
  emptyIcon,
  emptyAction,
  skeletonRows = 5,
}: DataTableProps<TData>) {
  const [sortState, setSortState] = useState<{
    columnId: string;
    direction: "asc" | "desc";
  } | null>(null);

  const sortedData = useMemo(() => {
    if (!sortState) return data;
    const col = columns.find((item) => item.id === sortState.columnId);
    if (!col?.sortValue) return data;

    const extract = col.sortValue;
    return [...data].sort((a, b) => {
      const av = extract(a);
      const bv = extract(b);
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv));
      }
      return sortState.direction === "asc" ? cmp : -cmp;
    });
  }, [columns, data, sortState]);

  const toggleSort = (columnId: string) => {
    setSortState((prev) => {
      if (!prev || prev.columnId !== columnId) {
        return { columnId, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { columnId, direction: "desc" };
      }
      return null;
    });
  };

  if (isPending) {
    return <DataTableSkeleton rows={skeletonRows} columnsCount={columns.length} />;
  }

  if (isError) {
    return (
      <ErrorState
        title={errorTitle}
        message={
          error instanceof Error ? error.message : "Failed to fetch data."
        }
        onRetry={onRetry}
        isRetrying={isFetching}
      />
    );
  }

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
        <Table>
          <TableHeader className="bg-cream/80">
            <TableRow className="border-border/70 hover:bg-transparent">
              {columns.map((column) => {
                const isSorted = sortState?.columnId === column.id;
                const SortIcon = !isSorted
                  ? ArrowUpDown
                  : sortState.direction === "asc"
                    ? ArrowUp
                    : ArrowDown;

                return (
                  <TableHead
                    key={column.id}
                    className={cn(
                      "px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground",
                      column.headerClassName,
                    )}
                  >
                    {column.sortable && column.sortValue ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className="inline-flex items-center gap-1.5 font-semibold text-foreground/80 hover:text-primary"
                      >
                        <span>{column.header}</span>
                        <SortIcon className="size-3.5 text-muted-foreground" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedData.map((row) => (
              <TableRow
                key={getRowKey(row)}
                className="border-border/60 transition-colors hover:bg-secondary/35"
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    className={cn("px-4 py-3.5", column.cellClassName)}
                  >
                    {column.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {meta && onPageChange ? (
        <PaginationControls meta={meta} onPageChange={onPageChange} />
      ) : null}
    </div>
  );
}
