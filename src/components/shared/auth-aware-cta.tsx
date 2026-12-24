"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { roleHomePath } from "@/types/auth";

export function HowItWorksCta() {
  const { user, isLoading } = useAuth();

  const secondaryLink = user
    ? user.role === "PLAYER"
      ? { label: "My bookings", href: "/dashboard/player/bookings" }
      : user.role === "TURF_OWNER"
        ? { label: "My turfs", href: "/dashboard/owner/turfs" }
        : { label: "Admin dashboard", href: "/dashboard/admin" }
    : null;

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Link
        href="/turfs"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
        )}
      >
        Find a venue
        <ArrowUpRight className="size-4" />
      </Link>
      {isLoading ? (
        <Skeleton className="h-11 w-36 rounded-xl" />
      ) : secondaryLink ? (
        <Link
          href={secondaryLink.href}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-xl border-border bg-card px-5 font-semibold",
          )}
        >
          {secondaryLink.label}
        </Link>
      ) : (
        <Link
          href="/register"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-xl border-border bg-card px-5 font-semibold",
          )}
        >
          Create account
        </Link>
      )}
    </div>
  );
}

export function OwnersHeroCta() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-11 w-40 rounded-xl bg-white/15" />
        <Skeleton className="h-11 w-36 rounded-xl bg-white/10" />
      </div>
    );
  }

  if (user) {
    const primary =
      user.role === "TURF_OWNER"
        ? { label: "Add a turf", href: "/dashboard/owner/turfs/new" }
        : user.role === "ADMIN"
          ? { label: "Turf approvals", href: "/dashboard/admin/turfs" }
          : { label: "Go to dashboard", href: roleHomePath(user.role) };

    const secondary =
      user.role === "PLAYER"
        ? { label: "Browse turfs", href: "/turfs" }
        : { label: "Go to dashboard", href: roleHomePath(user.role) };

    return (
      <div className="flex flex-wrap gap-3">
        <Link
          href={primary.href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
          )}
        >
          {primary.label}
          <ArrowUpRight className="size-4" />
        </Link>
        <Link
          href={secondary.href}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
          )}
        >
          {secondary.label}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/register?role=TURF_OWNER"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
        )}
      >
        List your venue
        <ArrowUpRight className="size-4" />
      </Link>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "outline", size: "lg" }),
          "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
        )}
      >
        Owner sign in
      </Link>
    </div>
  );
}

export function OwnersBottomCta() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <Skeleton className="h-11 w-36 rounded-xl" />;
  }

  if (user) {
    const action =
      user.role === "TURF_OWNER"
        ? { label: "Owner dashboard", href: "/dashboard/owner" }
        : user.role === "ADMIN"
          ? { label: "Admin dashboard", href: "/dashboard/admin" }
          : { label: "Browse turfs", href: "/turfs" };

    return (
      <Link
        href={action.href}
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 gap-1.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90",
        )}
      >
        {action.label}
        <ArrowUpRight className="size-4" />
      </Link>
    );
  }

  return (
    <Link
      href="/register?role=TURF_OWNER"
      className={cn(
        buttonVariants({ size: "lg" }),
        "h-11 gap-1.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90",
      )}
    >
      Get started
      <ArrowUpRight className="size-4" />
    </Link>
  );
}
