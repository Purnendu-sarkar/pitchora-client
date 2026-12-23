"use client";

import {
  Bell,
  CalendarCheck,
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Info,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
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
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from "@/hooks/use-notifications";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification, NotificationType } from "@/types/notification";

export function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "BOOKING_REQUEST":
      return CalendarCheck;
    case "BOOKING_APPROVED":
      return CheckCircle2;
    case "BOOKING_REJECTED":
    case "BOOKING_CANCELLED":
      return XCircle;
    case "PAYMENT_SUCCESS":
      return CreditCard;
    case "TURF_APPROVED":
      return ShieldCheck;
    case "GENERAL":
    default:
      return Info;
  }
}

export function NotificationBell() {
  const router = useRouter();
  const { data: unreadCount = 0 } = useUnreadNotificationCount(true);
  const { data: listData, isPending, isError, refetch } = useNotifications(
    { page: 1, limit: 6 },
    true,
  );
  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  const notifications = listData?.data ?? [];

  const handleNotificationClick = (item: AppNotification) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    router.push(item.link || "/dashboard/notifications");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Notifications (${unreadCount} unread)`}
            className="relative"
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 ? (
          <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(22rem,calc(100vw-1.5rem))] sm:w-96 p-0"
      >
        <div className="flex items-center justify-between px-3 py-2.5">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="p-0 text-sm font-semibold text-foreground">
              Notifications
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          {unreadCount > 0 ? (
            <button
              type="button"
              disabled={markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50"
            >
              <CheckCheck className="size-3.5" />
              Mark all read
            </button>
          ) : null}
        </div>

        <DropdownMenuSeparator className="my-0" />

        <div className="max-h-80 overflow-y-auto p-1">
          {isPending ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              Loading notifications...
            </p>
          ) : isError ? (
            <div className="space-y-2 px-3 py-5 text-center">
              <p className="text-xs text-destructive">
                Could not load notifications.
              </p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => void refetch()}
              >
                Retry
              </Button>
            </div>
          ) : notifications.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              No notifications yet.
            </p>
          ) : (
            notifications.map((item) => {
              const Icon = getNotificationIcon(item.type);
              return (
                <DropdownMenuItem
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={cn(
                    "flex cursor-pointer items-start gap-2.5 rounded-md px-2.5 py-2.5",
                    !item.isRead && "bg-primary/5",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full",
                      item.isRead
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          "line-clamp-1 text-xs",
                          item.isRead
                            ? "font-medium text-foreground"
                            : "font-semibold text-foreground",
                        )}
                      >
                        {item.title}
                      </p>
                      {!item.isRead ? (
                        <span
                          aria-label="Unread"
                          className="mt-1 size-2 shrink-0 rounded-full bg-primary"
                        />
                      ) : null}
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {item.message}
                    </p>
                    <p className="text-[11px] text-muted-foreground/80">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </DropdownMenuItem>
              );
            })
          )}
        </div>

        <DropdownMenuSeparator className="my-0" />
        <div className="p-1">
          <DropdownMenuItem
            render={<Link href="/dashboard/notifications" />}
            className="w-full cursor-pointer justify-center text-xs font-medium text-primary"
          >
            View all notifications
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
