import {
  getStatusMeta,
  StatusBadge,
  type AnyStatus,
} from "@/components/shared/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { roleLabel, type Role } from "@/types/auth";
import type { RoleCountItem, StatusCountItem } from "@/types/dashboard";

interface BreakdownRow {
  key: string;
  label: string;
  badge?: AnyStatus;
  count: number;
  barClass: string;
}

interface BreakdownCardProps {
  title: string;
  description?: string;
  rows: BreakdownRow[];
  total: number;
  emptyText?: string;
  isPending?: boolean;
}

function BreakdownCard({
  title,
  description,
  rows,
  total,
  emptyText = "No records yet.",
  isPending = false,
}: BreakdownCardProps) {
  return (
    <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
      <CardHeader className="pb-3">
        <CardTitle className="font-serif text-lg font-semibold text-primary">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-2 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 || total === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {emptyText}
          </p>
        ) : (
          <div className="space-y-4">
            {rows.map((row) => {
              const pct = Math.round((row.count / total) * 100);
              return (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    {row.badge ? (
                      <StatusBadge status={row.badge} />
                    ) : (
                      <span className="font-medium text-foreground">
                        {row.label}
                      </span>
                    )}
                    <span className="font-medium text-muted-foreground">
                      {row.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        row.barClass,
                      )}
                      style={{
                        width: `${Math.max(pct, row.count > 0 ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatusBreakdown({
  title = "Bookings by status",
  description,
  items,
  total,
  isPending = false,
}: {
  title?: string;
  description?: string;
  items: StatusCountItem[];
  total: number;
  isPending?: boolean;
}) {
  const rows: BreakdownRow[] = items.map((item) => {
    const meta = getStatusMeta(item.status);
    return {
      key: item.status,
      label: meta.label,
      badge: item.status,
      count: item.count,
      barClass: meta.barClass,
    };
  });

  return (
    <BreakdownCard
      title={title}
      description={description}
      rows={rows}
      total={total}
      emptyText="No bookings recorded yet."
      isPending={isPending}
    />
  );
}

const ROLE_BAR_CLASSES: Record<Role, string> = {
  PLAYER: "bg-olive",
  TURF_OWNER: "bg-primary",
  ADMIN: "bg-sky-600",
};

export function RoleBreakdown({
  title = "Users by role",
  description,
  items,
  total,
  isPending = false,
}: {
  title?: string;
  description?: string;
  items: RoleCountItem[];
  total: number;
  isPending?: boolean;
}) {
  const rows: BreakdownRow[] = items.map((item) => ({
    key: item.role,
    label: roleLabel(item.role),
    count: item.count,
    barClass: ROLE_BAR_CLASSES[item.role],
  }));

  return (
    <BreakdownCard
      title={title}
      description={description}
      rows={rows}
      total={total}
      emptyText="No users found."
      isPending={isPending}
    />
  );
}
