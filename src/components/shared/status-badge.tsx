import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { TurfStatus } from "@/types/turf";

type StatusTone = "amber" | "green" | "red" | "neutral";

interface StatusConfig {
  label: string;
  tone: StatusTone;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  green: "border-primary/25 bg-primary/10 text-primary",
  red: "border-destructive/25 bg-destructive/10 text-destructive",
  neutral: "border-border bg-muted text-muted-foreground",
};

// Extend this map in later steps for booking and payment statuses
const STATUS_CONFIG: Record<TurfStatus, StatusConfig> = {
  PENDING: { label: "Pending", tone: "amber" },
  APPROVED: { label: "Approved", tone: "green" },
  REJECTED: { label: "Rejected", tone: "red" },
  SUSPENDED: { label: "Suspended", tone: "neutral" },
};

export function StatusBadge({
  status,
  className,
}: {
  status: TurfStatus;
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
