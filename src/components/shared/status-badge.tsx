import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { BookingStatus, PaymentStatus } from "@/types/booking";
import type { PaymentAttemptStatus } from "@/types/payment";
import type { TurfStatus } from "@/types/turf";

export type AnyStatus =
  | TurfStatus
  | BookingStatus
  | PaymentStatus
  | PaymentAttemptStatus;

type StatusTone = "amber" | "green" | "blue" | "red" | "neutral";

interface StatusConfig {
  label: string;
  tone: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  green: "border-primary/25 bg-primary/10 text-primary",
  blue: "border-sky-200 bg-sky-50 text-sky-800",
  red: "border-destructive/25 bg-destructive/10 text-destructive",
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
};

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
      className={cn(TONE_CLASSES[config.tone], "font-medium", className)}
    >
      {config.label}
    </Badge>
  );
}
