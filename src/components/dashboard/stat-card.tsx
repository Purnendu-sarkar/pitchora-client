import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export type StatCardTone = "default" | "lime" | "blue" | "peach" | "sage";

const TONE_CLASSES: Record<StatCardTone, string> = {
  default: "bg-card border-border",
  lime: "bg-tint-lime border-border/70",
  blue: "bg-tint-blue border-border/70",
  peach: "bg-tint-peach border-border/70",
  sage: "bg-tint-sage border-border/70",
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  subtext?: string;
  tone?: StatCardTone;
  className?: string;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  subtext,
  tone = "default",
  className,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-2xl border shadow-[0_6px_22px_-16px_rgba(20,54,43,0.16)]",
        TONE_CLASSES[tone],
        className,
      )}
    >
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0 space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70">
            {label}
          </p>
          <p className="truncate font-serif text-3xl font-semibold tracking-tight text-primary">
            {value}
          </p>
          {subtext ? (
            <p className="truncate text-xs text-foreground/70">{subtext}</p>
          ) : null}
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-primary shadow-2xs">
          <Icon className="size-4.5" />
        </span>
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <Card
      className={cn(
        "rounded-2xl border border-border bg-card shadow-none",
        className,
      )}
    >
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="size-10 rounded-xl" />
      </CardContent>
    </Card>
  );
}
