"use client";

import { ChevronRight, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { NotificationBell } from "@/components/notification/notification-bell";
import { Container } from "@/components/shared/container";
import { LoadingState } from "@/components/shared/loading-state";
import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { getDashboardMenu } from "@/lib/dashboard-menu";
import { cn } from "@/lib/utils";
import { roleHomePath, roleLabel, type Role, type User } from "@/types/auth";

interface DashboardShellProps {
  allowedRole: Role;
  children: ReactNode;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function SidebarContent({
  user,
  pathname,
  isLoggingOut,
  onLogout,
  onNavigate,
}: {
  user: User;
  pathname: string;
  isLoggingOut: boolean;
  onLogout: () => void;
  onNavigate?: () => void;
}) {
  const menuItems = getDashboardMenu(user.role);

  return (
    <div className="flex h-full flex-col bg-surface-deep text-surface-deep-foreground">
      <div className="flex h-16 items-center border-b border-white/10 px-5">
        <Logo tone="inverse" />
      </div>

      <nav aria-label="Dashboard navigation" className="flex-1 space-y-1 p-3">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isOverview = item.href === roleHomePath(user.role);
          const isActive = isOverview
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors",
                isActive
                  ? "bg-lime font-semibold text-lime-foreground shadow-xs"
                  : "font-medium text-surface-deep-foreground/75 hover:bg-white/10 hover:text-surface-deep-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
          <Avatar size="sm">
            {user.avatarUrl ? (
              <AvatarImage src={user.avatarUrl} alt={user.name} />
            ) : null}
            <AvatarFallback className="bg-lime text-xs font-bold text-lime-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-surface-deep-foreground">
              {user.name}
            </p>
            <p className="truncate text-[11px] font-medium text-lime/90">
              {roleLabel(user.role)}
            </p>
            <p className="truncate text-[11px] text-surface-deep-foreground/65">
              {user.email}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isLoggingOut}
          onClick={onLogout}
          className="w-full justify-start gap-2.5 rounded-xl text-surface-deep-foreground/75 hover:bg-white/10 hover:text-surface-deep-foreground"
        >
          <LogOut className="size-4" />
          {isLoggingOut ? "Signing out..." : "Log out"}
        </Button>
      </div>
    </div>
  );
}

export function DashboardShell({ allowedRole, children }: DashboardShellProps) {
  const { user, isLoading } = useAuth();
  const logoutMutation = useLogout();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (isLoading || redirectedRef.current) {
      return;
    }

    if (!user) {
      redirectedRef.current = true;
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role !== allowedRole) {
      redirectedRef.current = true;
      toast.error(
        `You don't have access to that area. Redirected to your ${roleLabel(user.role)} dashboard.`,
      );
      router.replace(roleHomePath(user.role));
    }
  }, [allowedRole, isLoading, pathname, router, user]);

  if (isLoading || !user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen bg-background">
        <Container className="py-12">
          <LoadingState rows={4} />
        </Container>
      </div>
    );
  }

  const menuItems = getDashboardMenu(user.role);
  const activeItem = menuItems.find((item) =>
    item.href === roleHomePath(user.role)
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const pageTitle =
    pathname === "/dashboard/notifications"
      ? "Notifications"
      : activeItem?.label ?? `${roleLabel(user.role)} Dashboard`;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop fixed ~240px dark-green sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/10 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            user={user}
            pathname={pathname}
            isLoggingOut={logoutMutation.isPending}
            onLogout={() => logoutMutation.mutate()}
          />
        </div>
      </aside>

      {/* Main sage workspace */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className="rounded-xl lg:hidden"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent
                side="left"
                showCloseButton={false}
                className="w-64 border-r-white/10 bg-surface-deep p-0 text-surface-deep-foreground"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Navigation menu</SheetTitle>
                </SheetHeader>
                <SidebarContent
                  user={user}
                  pathname={pathname}
                  isLoggingOut={logoutMutation.isPending}
                  onLogout={() => {
                    setMobileOpen(false);
                    logoutMutation.mutate();
                  }}
                  onNavigate={() => setMobileOpen(false)}
                />
              </SheetContent>
            </Sheet>

            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              <Link
                href={roleHomePath(user.role)}
                className="hidden font-medium text-muted-foreground hover:text-primary sm:inline"
              >
                Dashboard
              </Link>
              <ChevronRight className="hidden size-3.5 text-muted-foreground/70 sm:inline" />
              <span className="truncate font-serif text-base font-semibold tracking-tight text-primary sm:text-lg">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <NotificationBell />
            <div className="flex items-center gap-2 rounded-full border border-border bg-background px-2 py-1">
              <Avatar size="sm">
                {user.avatarUrl ? (
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                ) : null}
                <AvatarFallback className="bg-primary text-[11px] font-semibold text-lime">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <Badge className="hidden rounded-full border-0 bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary sm:inline-flex">
                {roleLabel(user.role)}
              </Badge>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
