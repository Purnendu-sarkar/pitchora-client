import {
  Bell,
  CalendarCheck,
  ClipboardList,
  Compass,
  CreditCard,
  Heart,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types/auth";

export interface DashboardMenuItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_MENU_BY_ROLE: Record<Role, DashboardMenuItem[]> = {
  PLAYER: [
    { label: "Overview", href: "/dashboard/player", icon: LayoutDashboard },
    { label: "Browse Turfs", href: "/turfs", icon: Compass },
    {
      label: "My Bookings",
      href: "/dashboard/player/bookings",
      icon: CalendarCheck,
    },
    { label: "Payments", href: "/dashboard/player/payments", icon: CreditCard },
    { label: "Wishlist", href: "/dashboard/player/wishlist", icon: Heart },
    {
      label: "Notifications",
      href: "/dashboard/player/notifications",
      icon: Bell,
    },
  ],
  TURF_OWNER: [
    { label: "Overview", href: "/dashboard/owner", icon: LayoutDashboard },
    { label: "My Turfs", href: "/dashboard/owner/turfs", icon: MapPin },
    {
      label: "Booking Requests",
      href: "/dashboard/owner/bookings",
      icon: ClipboardList,
    },
    { label: "Payments", href: "/dashboard/owner/payments", icon: CreditCard },
    {
      label: "Notifications",
      href: "/dashboard/owner/notifications",
      icon: Bell,
    },
  ],
  ADMIN: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Turf Approvals",
      href: "/dashboard/admin/turfs",
      icon: ShieldCheck,
    },
    {
      label: "All Bookings",
      href: "/dashboard/admin/bookings",
      icon: CalendarCheck,
    },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    {
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: Bell,
    },
  ],
};

export function getDashboardMenu(role: Role): DashboardMenuItem[] {
  return DASHBOARD_MENU_BY_ROLE[role];
}
