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
    mineLists: () => [...queryKeys.turfs.all, "mine"] as const,
    mine: (params: MyTurfsQuery) =>
      [...queryKeys.turfs.mineLists(), params] as const,
    mineDetail: (id: string) =>
      [...queryKeys.turfs.all, "mine-detail", id] as const,
    adminLists: () => [...queryKeys.turfs.all, "admin"] as const,
    adminList: (params: AdminTurfsQuery) =>
      [...queryKeys.turfs.adminLists(), params] as const,
  },
} as const;
