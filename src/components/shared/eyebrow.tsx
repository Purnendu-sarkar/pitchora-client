import { cn } from "@/lib/utils";

interface EyebrowProps {
  children: string;
  tone?: "default" | "inverse";
  className?: string;
}

export function Eyebrow({
  children,
  tone = "default",
  className,
}: EyebrowProps) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em]",
        tone === "inverse" ? "text-lime" : "text-primary/80",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="size-1.5 rounded-full bg-lime ring-2 ring-lime/25"
      />
      <span>{children}</span>
    </p>
  );
}
