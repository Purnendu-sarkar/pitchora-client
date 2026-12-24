"use client";

import { ArrowUpRight, Info } from "lucide-react";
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
    if (user.role === "TURF_OWNER") {
      return (
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard/owner/turfs/new"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-1.5 rounded-xl bg-lime px-6 font-semibold text-lime-foreground hover:bg-lime/90",
            )}
          >
            Add a turf
            <ArrowUpRight className="size-4" />
          </Link>
          <Link
            href="/dashboard/owner"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 rounded-xl border-white/25 bg-transparent px-5 font-semibold text-surface-deep-foreground hover:bg-white/10 hover:text-surface-deep-foreground",
            )}
          >
            Owner dashboard
          </Link>
        </div>
      );
    }

    const isAdmin = user.role === "ADMIN";
    const primary = isAdmin
      ? { label: "Turf approvals", href: "/dashboard/admin/turfs" }
      : { label: "Browse turfs", href: "/turfs" };
    const secondary = { label: "Go to dashboard", href: roleHomePath(user.role) };
    const notice = isAdmin
      ? "This page is for prospective venue owners. You are signed in as an admin."
      : "This page is for venue owners. Looking to book a pitch instead?";

    return (
      <div className="space-y-4">
        <div className="flex max-w-lg items-start gap-2.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs leading-relaxed text-surface-deep-foreground/90">
          <Info className="mt-0.5 size-4 shrink-0 text-lime" />
          <span>{notice}</span>
        </div>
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
            {isAdmin ? "Admin dashboard" : secondary.label}
          </Link>
        </div>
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
    if (user.role === "TURF_OWNER") {
      return (
        <Link
          href="/dashboard/owner"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 gap-1.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90",
          )}
        >
          Owner dashboard
          <ArrowUpRight className="size-4" />
        </Link>
      );
    }

    const isAdmin = user.role === "ADMIN";
    return (
      <div className="flex flex-wrap gap-3">
        <Link
          href={isAdmin ? "/dashboard/admin/turfs" : "/turfs"}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 gap-1.5 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90",
          )}
        >
          {isAdmin ? "Turf approvals" : "Browse turfs"}
          <ArrowUpRight className="size-4" />
        </Link>
        <Link
          href={roleHomePath(user.role)}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-11 rounded-xl border-border bg-card px-5 font-semibold",
          )}
        >
          {isAdmin ? "Admin dashboard" : "Go to dashboard"}
        </Link>
      </div>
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
