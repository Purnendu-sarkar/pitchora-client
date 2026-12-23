"use client";

import { LogOut, Menu } from "lucide-react";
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
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-surface-deep-foreground/80 hover:bg-white/10 hover:text-surface-deep-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-3">
        <div className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2.5">
          <Avatar size="sm">
            {user.avatarUrl ? (
              <AvatarImage src={user.avatarUrl} alt={user.name} />
            ) : null}
            <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-surface-deep-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs text-surface-deep-foreground/70">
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
          className="w-full justify-start gap-2.5 text-surface-deep-foreground/80 hover:bg-white/10 hover:text-surface-deep-foreground"
        >
          <LogOut className="size-4" />
          {isLoggingOut ? "Signing out..." : "Logout"}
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
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent
            user={user}
            pathname={pathname}
            isLoggingOut={logoutMutation.isPending}
            onLogout={() => logoutMutation.mutate()}
          />
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    className="lg:hidden"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu className="size-4" />
              </SheetTrigger>
              <SheetContent
                side="left"
                showCloseButton={false}
                className="w-72 border-r-white/10 bg-surface-deep p-0 text-surface-deep-foreground"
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

            <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell />
            <Badge className="bg-primary/10 text-primary border border-primary/20">
              {roleLabel(user.role)}
            </Badge>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
