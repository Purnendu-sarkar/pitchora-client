import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function AdminDashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <DashboardShell allowedRole="ADMIN">{children}</DashboardShell>;
}
