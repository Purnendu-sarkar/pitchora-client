"use client";

import { Heart } from "lucide-react";
import type { MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useToggleWishlist, useWishlistIds } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";

interface WishlistHeartButtonProps {
  turfId: string;
  turfName: string;
  variant?: "card" | "detail";
  className?: string;
}

export function WishlistHeartButton({
  turfId,
  turfName,
  variant = "card",
  className,
}: WishlistHeartButtonProps) {
  const { user } = useAuth();
  const isPlayer = user?.role === "PLAYER";
  const { data: wishlistIds } = useWishlistIds(isPlayer);
  const toggleMutation = useToggleWishlist();

  if (!isPlayer) {
    return null;
  }

  const wishlisted = Boolean(wishlistIds?.includes(turfId));

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMutation.mutate({ turfId, wishlisted });
  };

  if (variant === "detail") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleClick}
        aria-pressed={wishlisted}
        aria-label={
          wishlisted
            ? `Remove ${turfName} from wishlist`
            : `Save ${turfName} to wishlist`
        }
        className={cn(
          "gap-1.5",
          wishlisted &&
            "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15",
          className,
        )}
      >
        <Heart
          className={cn(
            "size-4 transition-colors",
            wishlisted && "fill-primary text-primary",
          )}
        />
        <span>{wishlisted ? "Saved" : "Save"}</span>
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={wishlisted}
      aria-label={
        wishlisted
          ? `Remove ${turfName} from wishlist`
          : `Save ${turfName} to wishlist`
      }
      className={cn(
        "flex size-8 items-center justify-center rounded-full border border-white/25 bg-surface-deep/80 text-white backdrop-blur-xs transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        wishlisted && "border-primary/60 bg-white text-primary",
        className,
      )}
    >
      <Heart
        className={cn(
          "size-4 transition-colors",
          wishlisted ? "fill-primary text-primary" : "text-white",
        )}
      />
    </button>
  );
}
