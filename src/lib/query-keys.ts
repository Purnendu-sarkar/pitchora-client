import type { MyBookingsQuery, OwnerBookingsQuery } from "@/types/booking";
import type { AdminBookingsQuery, AdminUsersQuery } from "@/types/dashboard";
import type { ListNotificationsQuery } from "@/types/notification";
import type { AdminPaymentsQuery, PaymentsListQuery } from "@/types/payment";
import type { TurfReviewsQuery } from "@/types/review";
import type {
  AdminTurfsQuery,
  MyTurfsQuery,
  PublicTurfQuery,
} from "@/types/turf";
import type { WishlistQuery } from "@/lib/wishlist-api";

export const queryKeys = {
  health: {
    all: ["health"] as const,
    status: () => [...queryKeys.health.all, "status"] as const,
  },
  auth: {
    all: ["auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  turfs: {
    all: ["turfs"] as const,
    lists: () => [...queryKeys.turfs.all, "list"] as const,
    list: (params: PublicTurfQuery) =>
      [...queryKeys.turfs.lists(), params] as const,
    details: () => [...queryKeys.turfs.all, "detail"] as const,
    detail: (slug: string) => [...queryKeys.turfs.details(), slug] as const,
    availability: (slug: string, date: string) =>
      [...queryKeys.turfs.all, "availability", slug, date] as const,
    mineLists: () => [...queryKeys.turfs.all, "mine"] as const,
    mine: (params: MyTurfsQuery) =>
      [...queryKeys.turfs.mineLists(), params] as const,
    mineDetail: (id: string) =>
      [...queryKeys.turfs.all, "mine-detail", id] as const,
    adminLists: () => [...queryKeys.turfs.all, "admin"] as const,
    adminList: (params: AdminTurfsQuery) =>
      [...queryKeys.turfs.adminLists(), params] as const,
  },
  bookings: {
    all: ["bookings"] as const,
    mineLists: () => [...queryKeys.bookings.all, "mine"] as const,
    mine: (params: MyBookingsQuery) =>
      [...queryKeys.bookings.mineLists(), params] as const,
    ownerLists: () => [...queryKeys.bookings.all, "owner"] as const,
    owner: (params: OwnerBookingsQuery) =>
      [...queryKeys.bookings.ownerLists(), params] as const,
    adminLists: () => [...queryKeys.bookings.all, "admin"] as const,
    adminList: (params: AdminBookingsQuery) =>
      [...queryKeys.bookings.adminLists(), params] as const,
    detail: (id: string) => [...queryKeys.bookings.all, "detail", id] as const,
  },
  payments: {
    all: ["payments"] as const,
    mineLists: () => [...queryKeys.payments.all, "mine"] as const,
    mine: (params: PaymentsListQuery) =>
      [...queryKeys.payments.mineLists(), params] as const,
    ownerLists: () => [...queryKeys.payments.all, "owner"] as const,
    owner: (params: PaymentsListQuery) =>
      [...queryKeys.payments.ownerLists(), params] as const,
    adminLists: () => [...queryKeys.payments.all, "admin"] as const,
    adminList: (params: AdminPaymentsQuery) =>
      [...queryKeys.payments.adminLists(), params] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    player: () => [...queryKeys.dashboard.all, "player"] as const,
    owner: () => [...queryKeys.dashboard.all, "owner"] as const,
    admin: () => [...queryKeys.dashboard.all, "admin"] as const,
  },
  adminUsers: {
    all: ["admin-users"] as const,
    lists: () => [...queryKeys.adminUsers.all, "list"] as const,
    list: (params: AdminUsersQuery) =>
      [...queryKeys.adminUsers.lists(), params] as const,
    detail: (id: string) => [...queryKeys.adminUsers.all, "detail", id] as const,
  },
  reviews: {
    all: ["reviews"] as const,
    byTurf: (slug: string) => [...queryKeys.reviews.all, "turf", slug] as const,
    list: (slug: string, params: TurfReviewsQuery) =>
      [...queryKeys.reviews.byTurf(slug), "list", params] as const,
    eligibility: (slug: string) =>
      [...queryKeys.reviews.byTurf(slug), "eligibility"] as const,
  },
  wishlist: {
    all: ["wishlist"] as const,
    lists: () => [...queryKeys.wishlist.all, "list"] as const,
    list: (params: WishlistQuery) =>
      [...queryKeys.wishlist.lists(), params] as const,
    ids: () => [...queryKeys.wishlist.all, "ids"] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    lists: () => [...queryKeys.notifications.all, "list"] as const,
    list: (params: ListNotificationsQuery) =>
      [...queryKeys.notifications.lists(), params] as const,
    unreadCount: () => [...queryKeys.notifications.all, "unread-count"] as const,
  },
} as const;
