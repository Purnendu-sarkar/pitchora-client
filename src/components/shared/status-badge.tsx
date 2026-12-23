import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { UserStatus } from "@/types/auth";
import type { BookingStatus, PaymentStatus } from "@/types/booking";
import type { PaymentAttemptStatus } from "@/types/payment";
import type { TurfStatus } from "@/types/turf";

export type AnyStatus =
  | TurfStatus
  | BookingStatus
  | PaymentStatus
  | PaymentAttemptStatus
  | UserStatus;

type StatusTone = "amber" | "green" | "blue" | "red" | "neutral";

interface StatusConfig {
  label: string;
  tone: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  blue: "border-sky-200 bg-sky-50 text-sky-800",
  red: "border-rose-200 bg-rose-50 text-rose-800",
  neutral: "border-border bg-muted text-muted-foreground",
};

const STATUS_CONFIG: Record<AnyStatus, StatusConfig> = {
  PENDING: { label: "Pending", tone: "amber" },
  PENDING_APPROVAL: { label: "Pending Approval", tone: "amber" },
  INITIATED: { label: "Initiated", tone: "amber" },
  APPROVED: { label: "Approved", tone: "green" },
  CONFIRMED: { label: "Confirmed", tone: "green" },
  SUCCESS: { label: "Success", tone: "green" },
  COMPLETED: { label: "Completed", tone: "blue" },
  REJECTED: { label: "Rejected", tone: "red" },
  SUSPENDED: { label: "Suspended", tone: "neutral" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  EXPIRED: { label: "Expired", tone: "neutral" },
  UNPAID: { label: "Unpaid", tone: "neutral" },
  PAID: { label: "Paid", tone: "green" },
  FAILED: { label: "Failed", tone: "red" },
  REFUNDED: { label: "Refunded", tone: "blue" },
  ACTIVE: { label: "Active", tone: "green" },
  BLOCKED: { label: "Blocked", tone: "red" },
};

export const STATUS_BAR_CLASSES: Record<StatusTone, string> = {
  amber: "bg-amber-500",
  green: "bg-olive",
  blue: "bg-sky-500",
  red: "bg-rose-500",
  neutral: "bg-muted-foreground/60",
};

export function getStatusMeta(status: AnyStatus): StatusConfig & {
  barClass: string;
} {
  const config = STATUS_CONFIG[status];
  return {
    ...config,
    barClass: STATUS_BAR_CLASSES[config.tone],
  };
}

export function StatusBadge({
  status,
  className,
}: {
  status: AnyStatus;
  className?: string;
}) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge
      variant="outline"
      className={cn(
        TONE_CLASSES[config.tone],
        "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        className,
      )}
    >
      {config.label}
    </Badge>
  );
}
