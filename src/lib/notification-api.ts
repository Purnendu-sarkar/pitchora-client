import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  AppNotification,
  ListNotificationsQuery,
  MarkAllReadResult,
  UnreadCountResult,
} from "@/types/notification";
import type { PaginatedResponse } from "@/types/turf";

function buildQueryString(
  params: Record<string, string | number | boolean | undefined>,
): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") {
      continue;
    }
    searchParams.set(key, String(value));
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

export const notificationApi = {
  getNotifications: (params: ListNotificationsQuery = {}) =>
    apiClient.get<PaginatedResponse<AppNotification>>(
      `/notifications${buildQueryString({ ...params })}`,
    ),

  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<ApiResponse<UnreadCountResult>>(
      "/notifications/unread-count",
    );
    return response.data.count;
  },

  markRead: async (id: string): Promise<AppNotification> => {
    const response = await apiClient.patch<ApiResponse<AppNotification>>(
      `/notifications/${encodeURIComponent(id)}/read`,
    );
    return response.data;
  },

  markAllRead: async (): Promise<{ updated: number; message: string }> => {
    const response = await apiClient.patch<ApiResponse<MarkAllReadResult>>(
      "/notifications/read-all",
    );
    return { ...response.data, message: response.message };
  },
};
