"use client";

import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Compass,
  CreditCard,
  Heart,
  MapPin,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { roleLabel, type Role } from "@/types/auth";

interface QuickAction {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

const QUICK_ACTIONS_BY_ROLE: Record<Role, QuickAction[]> = {
  PLAYER: [
    {
      title: "Browse turfs",
      description: "Explore approved turfs across Dhaka by sport, area, and price.",
      href: "/turfs",
      icon: Compass,
    },
    {
      title: "My bookings",
      description: "Track pending requests, upcoming matches, and payment status.",
      href: "/dashboard/player/bookings",
      icon: CalendarCheck,
    },
    {
      title: "Wishlist",
      description: "Revisit your saved venues for fast repeat booking.",
      href: "/dashboard/player/wishlist",
      icon: Heart,
    },
  ],
  TURF_OWNER: [
    {
      title: "My turfs",
      description: "Manage your listed venues, hourly pricing, and operating hours.",
      href: "/dashboard/owner/turfs",
      icon: MapPin,
    },
    {
      title: "Booking requests",
      description: "Review incoming hourly slot requests from players.",
      href: "/dashboard/owner/bookings",
      icon: ClipboardList,
    },
    {
      title: "Earnings",
      description: "Monitor verified SSLCommerz payments and booking payouts.",
      href: "/dashboard/owner/payments",
      icon: Wallet,
    },
  ],
  ADMIN: [
    {
      title: "Users",
      description: "Search accounts, manage roles, and enforce platform access.",
      href: "/dashboard/admin/users",
      icon: Users,
    },
    {
      title: "Turf approvals",
      description: "Inspect pending turf submissions before they go live.",
      href: "/dashboard/admin/turfs",
      icon: ShieldCheck,
    },
    {
      title: "Payments",
      description: "Audit booking transactions and gateway payment attempts.",
      href: "/dashboard/admin/payments",
      icon: CreditCard,
    },
  ],
};

export function RoleOverview({ role }: { role: Role }) {
  const { user, isLoading } = useAuth();

  if (isLoading || !user) {
    return <LoadingState rows={4} />;
  }

  const actions = QUICK_ACTIONS_BY_ROLE[role];
  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome, {user.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            Your {roleLabel(user.role).toLowerCase()} workspace is ready.
          </p>
        </div>
        <Badge className="bg-primary/10 text-primary border border-primary/20">
          {roleLabel(user.role)}
        </Badge>
      </div>

      <Card className="border border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Account Summary
          </CardTitle>
          <CardDescription>
            Authenticated session loaded from your verified Pitchora account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 border-t border-border pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Name
              </dt>
              <dd className="mt-1 font-medium text-foreground">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Email
              </dt>
              <dd className="mt-1 truncate font-medium text-foreground">
                {user.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Role
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {roleLabel(user.role)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Member Since
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {memberSince}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.href}
                href={action.href}
                className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full border border-border shadow-none transition-colors group-hover:border-primary/50 group-hover:bg-accent/40">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-4.5" />
                      </span>
                      <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold">
                      {action.title}
                    </CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
