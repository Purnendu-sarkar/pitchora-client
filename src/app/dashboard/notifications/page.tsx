"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { NotificationsView } from "@/components/notification/notifications-view";
import { Container } from "@/components/shared/container";
import { LoadingState } from "@/components/shared/loading-state";
import { useAuth } from "@/hooks/use-auth";

export default function SharedNotificationsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/login?next=%2Fdashboard%2Fnotifications");
    }
  }, [isLoading, router, user]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <Container className="py-12">
          <LoadingState rows={4} />
        </Container>
      </div>
    );
  }

  return (
    <DashboardShell allowedRole={user.role}>
      <NotificationsView />
    </DashboardShell>
  );
}
