import type { MyBookingsQuery, OwnerBookingsQuery } from "@/types/booking";
import type { AdminPaymentsQuery, PaymentsListQuery } from "@/types/payment";
import type {
  AdminTurfsQuery,
  MyTurfsQuery,
  PublicTurfQuery,
} from "@/types/turf";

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
} as const;
