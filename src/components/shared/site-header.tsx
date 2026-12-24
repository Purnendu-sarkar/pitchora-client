"use client";

import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { roleHomePath, roleLabel } from "@/types/auth";

const BASE_PUBLIC_NAV = [
  { label: "Explore", href: "/turfs" },
  { label: "How it works", href: "/how-it-works" },
] as const;

const OWNERS_NAV_ITEM = { label: "For venue owners", href: "/owners" } as const;

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function SiteHeader() {
  const { user, isLoading } = useAuth();
  const logoutMutation = useLogout();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const showOwnersLink = !isLoading && (!user || user.role === "TURF_OWNER");
  const navItems = showOwnersLink
    ? [...BASE_PUBLIC_NAV, OWNERS_NAV_ITEM]
    : [...BASE_PUBLIC_NAV];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Open menu"
                  className="md:hidden"
                />
              }
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 bg-background">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <Logo />
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4">
                {navItems.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-secondary",
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                {isLoading ? (
                  <Skeleton className="h-9 w-full rounded-xl" />
                ) : null}
                {isLoading ? (
                  <div className="mt-4 space-y-2 border-t border-border pt-4">
                    <Skeleton className="h-10 w-full rounded-xl" />
                    <Skeleton className="h-10 w-full rounded-xl" />
                  </div>
                ) : !user ? (
                  <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants({ variant: "outline" }),
                        "rounded-xl",
                      )}
                    >
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className={cn(buttonVariants(), "rounded-xl")}
                    >
                      Get started
                      <ArrowUpRight className="size-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
                    <Link
                      href={roleHomePath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        buttonVariants(),
                        "gap-1.5 rounded-xl",
                      )}
                    >
                      <LayoutDashboard className="size-4" />
                      Dashboard
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={logoutMutation.isPending}
                      onClick={() => {
                        setMobileOpen(false);
                        logoutMutation.mutate();
                      }}
                      className="gap-1.5 rounded-xl text-destructive hover:text-destructive"
                    >
                      <LogOut className="size-4" />
                      {logoutMutation.isPending ? "Signing out..." : "Logout"}
                    </Button>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>

          <Logo />
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium md:flex"
        >
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 transition-colors",
                  active
                    ? "text-primary font-semibold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-primary"
                    : "text-muted-foreground hover:text-primary",
                )}
              >
                {item.label}
              </Link>
            );
          })}
          {isLoading ? <Skeleton className="h-4 w-28 rounded" /> : null}
        </nav>

        <div className="flex items-center gap-2.5">
          {isLoading ? (
            <Skeleton className="h-9 w-32 rounded-full" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 gap-2 rounded-full border-border bg-card px-2.5 text-foreground hover:bg-secondary"
                  />
                }
              >
                <Avatar size="sm">
                  {user.avatarUrl ? (
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                  ) : null}
                  <AvatarFallback className="bg-primary text-xs font-semibold text-lime">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate text-sm font-medium sm:inline">
                  {user.name}
                </span>
                <Badge className="hidden rounded-full bg-secondary text-primary sm:inline-flex">
                  {roleLabel(user.role)}
                </Badge>
                <ChevronDown className="size-3.5 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {user.name}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push(roleHomePath(user.role))}
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  <LogOut className="size-4" />
                  {logoutMutation.isPending ? "Signing out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:text-primary sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "h-9 gap-1 rounded-xl bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90",
                )}
              >
                Get started
                <ArrowUpRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
