import { CircleDot, Feather, Layers, Trophy, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SportType } from "@/types/turf";

const SPORT_ICONS: Record<SportType, LucideIcon> = {
  FOOTBALL: Trophy,
  CRICKET: CircleDot,
  BADMINTON: Feather,
  MULTI_SPORT: Layers,
};

interface TurfPlaceholderProps {
  name: string;
  sportType: SportType;
  compact?: boolean;
  className?: string;
}

export function TurfPlaceholder({
  name,
  sportType,
  compact = false,
  className,
}: TurfPlaceholderProps) {
  const Icon = SPORT_ICONS[sportType];

  return (
    <div
      className={cn(
        "relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-surface-deep via-primary to-surface-deep/90 px-4 text-center text-surface-deep-foreground",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="size-40 rounded-full border border-white/10" />
        <div className="absolute inset-x-0 h-px bg-white/10" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2.5">
        <span
          className={cn(
            "flex items-center justify-center rounded-full border border-lime/35 bg-lime/15 text-lime",
            compact ? "size-8" : "size-12",
          )}
        >
          <Icon className={compact ? "size-4" : "size-5"} />
        </span>
        {!compact ? (
          <p className="line-clamp-2 max-w-52 font-serif text-sm font-medium tracking-tight text-surface-deep-foreground/90">
            {name}
          </p>
        ) : null}
      </div>
    </div>
  );
}
