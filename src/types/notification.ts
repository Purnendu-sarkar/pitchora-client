export type NotificationType =
  | "BOOKING_REQUEST"
  | "BOOKING_APPROVED"
  | "BOOKING_REJECTED"
  | "PAYMENT_SUCCESS"
  | "BOOKING_CANCELLED"
  | "TURF_APPROVED"
  | "GENERAL";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ListNotificationsQuery {
  unreadOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface UnreadCountResult {
  count: number;
}

export interface MarkAllReadResult {
  updated: number;
}
