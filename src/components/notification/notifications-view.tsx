"use client";

import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { getNotificationIcon } from "@/components/notification/notification-bell";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationCount,
} from "@/hooks/use-notifications";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types/notification";

type ReadFilter = "ALL" | "UNREAD";

export function NotificationsView() {
  const router = useRouter();
  const [filter, setFilter] = useState<ReadFilter>("ALL");
  const [page, setPage] = useState(1);

  const { data: unreadCount = 0 } = useUnreadNotificationCount(true);
  const { data, isPending, isError, error, refetch, isFetching } =
    useNotifications({
      unreadOnly: filter === "UNREAD" ? true : undefined,
      page,
      limit: 10,
    });

  const markReadMutation = useMarkNotificationRead();
  const markAllMutation = useMarkAllNotificationsRead();

  const notifications = data?.data ?? [];
  const meta = data?.meta;

  const handleOpen = (item: AppNotification) => {
    if (!item.isRead) {
      markReadMutation.mutate(item.id);
    }
    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAll = () => {
    markAllMutation.mutate(undefined, {
      onSuccess: (res) => {
        toast.success(res.message);
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not mark all read.",
        );
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Updates"
        title="Notifications"
        description="Stay updated on bookings, SSLCommerz confirmations, turf reviews, and approvals."
        action={
          unreadCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={markAllMutation.isPending}
              onClick={handleMarkAll}
              className="gap-1.5"
            >
              {markAllMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <CheckCheck className="size-4" />
              )}
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <Tabs
        value={filter}
        onValueChange={(value) => {
          setFilter(value as ReadFilter);
          setPage(1);
        }}
      >
        <TabsList>
          <TabsTrigger value="ALL">All</TabsTrigger>
          <TabsTrigger value="UNREAD">
            Unread{unreadCount > 0 ? ` (${unreadCount})` : ""}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {isPending ? (
        <LoadingState rows={4} />
      ) : isError ? (
        <ErrorState
          title="Could not load notifications"
          message={
            error instanceof Error
              ? error.message
              : "Failed to fetch notifications."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="size-5" />}
          title={
            filter === "UNREAD"
              ? "No unread notifications"
              : "No notifications yet"
          }
          description={
            filter === "UNREAD"
              ? "You're caught up on all recent updates."
              : "Activity across bookings, payments, and reviews will appear here."
          }
          action={
            filter === "UNREAD" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilter("ALL");
                  setPage(1);
                }}
              >
                Show all notifications
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => {
            const Icon = getNotificationIcon(item.type);
            return (
              <Card
                key={item.id}
                className={cn(
                  "border shadow-none transition-colors",
                  item.isRead
                    ? "border-border"
                    : "border-primary/30 bg-primary/5",
                )}
              >
                <CardContent className="p-0">
                  <button
                    type="button"
                    onClick={() => handleOpen(item)}
                    className="flex w-full items-start gap-3.5 p-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full",
                        item.isRead
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/15 text-primary",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm",
                            item.isRead
                              ? "font-medium text-foreground"
                              : "font-semibold text-foreground",
                          )}
                        >
                          {item.title}
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                          {!item.isRead ? (
                            <span
                              aria-label="Unread"
                              className="size-2 rounded-full bg-primary"
                            />
                          ) : null}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.message}
                      </p>
                    </div>
                  </button>
                </CardContent>
              </Card>
            );
          })}

          {meta ? (
            <PaginationControls meta={meta} onPageChange={setPage} />
          ) : null}
        </div>
      )}
    </div>
  );
}
