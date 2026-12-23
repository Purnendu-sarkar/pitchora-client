import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function OwnerDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <DashboardShell allowedRole="TURF_OWNER">{children}</DashboardShell>;
}
