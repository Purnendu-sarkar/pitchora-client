import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function PlayerDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <DashboardShell allowedRole="PLAYER">{children}</DashboardShell>;
}
