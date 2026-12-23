import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { PaginatedResponse, Turf } from "@/types/turf";

export interface WishlistQuery {
  page?: number;
  limit?: number;
}

function buildQueryString(
  params: Record<string, string | number | undefined>,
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

export const wishlistApi = {
  getWishlist: (params: WishlistQuery = {}) =>
    apiClient.get<PaginatedResponse<Turf>>(
      `/wishlist${buildQueryString({ ...params })}`,
    ),

  getWishlistIds: async (): Promise<string[]> => {
    const response =
      await apiClient.get<ApiResponse<{ turfIds: string[] }>>("/wishlist/ids");
    return response.data.turfIds;
  },

  add: async (
    turfId: string,
  ): Promise<{ turfId: string; wishlisted: boolean; message: string }> => {
    const response = await apiClient.post<
      ApiResponse<{ turfId: string; wishlisted: boolean }>
    >(`/wishlist/${encodeURIComponent(turfId)}`);
    return { ...response.data, message: response.message };
  },

  remove: async (
    turfId: string,
  ): Promise<{ turfId: string; wishlisted: boolean; message: string }> => {
    const response = await apiClient.delete<
      ApiResponse<{ turfId: string; wishlisted: boolean }>
    >(`/wishlist/${encodeURIComponent(turfId)}`);
    return { ...response.data, message: response.message };
  },
};
