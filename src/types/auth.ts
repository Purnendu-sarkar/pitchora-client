export type Role = "PLAYER" | "TURF_OWNER" | "ADMIN";
export type UserStatus = "ACTIVE" | "BLOCKED";

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  phone: string | null;
  role: Role;
  status: UserStatus;
  createdAt: string;
}

export function roleHomePath(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "TURF_OWNER":
      return "/dashboard/owner";
    case "PLAYER":
      return "/dashboard/player";
  }
}

export function roleLabel(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "Admin";
    case "TURF_OWNER":
      return "Turf Owner";
    case "PLAYER":
      return "Player";
  }
}

export function safeNextPath(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null;
  }
  return next;
}
