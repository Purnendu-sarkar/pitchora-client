import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  AdminTurfsQuery,
  CreateTurfPayload,
  ModerateTurfPayload,
  MyTurfsQuery,
  PaginatedResponse,
  PublicTurfQuery,
  Turf,
  UpdateTurfPayload,
} from "@/types/turf";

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

export const turfApi = {
  getPublicTurfs: (params: PublicTurfQuery = {}) =>
    apiClient.get<PaginatedResponse<Turf>>(
      `/turfs${buildQueryString({ ...params })}`,
    ),

  getPublicTurfBySlug: async (slug: string): Promise<Turf> => {
    const response = await apiClient.get<ApiResponse<Turf>>(
      `/turfs/${encodeURIComponent(slug)}`,
    );
    return response.data;
  },

  getMyTurfs: (params: MyTurfsQuery = {}) =>
    apiClient.get<PaginatedResponse<Turf>>(
      `/turfs/mine${buildQueryString({ ...params })}`,
    ),

  getMyTurfById: async (id: string): Promise<Turf> => {
    const response = await apiClient.get<ApiResponse<Turf>>(
      `/turfs/mine/${encodeURIComponent(id)}`,
    );
    return response.data;
  },

  createTurf: async (payload: CreateTurfPayload): Promise<Turf> => {
    const response = await apiClient.post<ApiResponse<Turf>>("/turfs", payload);
    return response.data;
  },

  updateTurf: async (id: string, payload: UpdateTurfPayload): Promise<Turf> => {
    const response = await apiClient.patch<ApiResponse<Turf>>(
      `/turfs/${encodeURIComponent(id)}`,
      payload,
    );
    return response.data;
  },

  deleteTurf: (id: string) =>
    apiClient.delete<ApiResponse<null>>(`/turfs/${encodeURIComponent(id)}`),

  uploadTurfImages: async (id: string, files: File[]): Promise<Turf> => {
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }
    const response = await apiClient.post<ApiResponse<Turf>>(
      `/turfs/${encodeURIComponent(id)}/images`,
      formData,
    );
    return response.data;
  },

  deleteTurfImage: async (id: string, imageId: string): Promise<Turf> => {
    const response = await apiClient.delete<ApiResponse<Turf>>(
      `/turfs/${encodeURIComponent(id)}/images/${encodeURIComponent(imageId)}`,
    );
    return response.data;
  },

  getAdminTurfs: (params: AdminTurfsQuery = {}) =>
    apiClient.get<PaginatedResponse<Turf>>(
      `/admin/turfs${buildQueryString({ ...params })}`,
    ),

  moderateTurf: async (
    id: string,
    payload: ModerateTurfPayload,
  ): Promise<{ turf: Turf; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Turf>>(
      `/admin/turfs/${encodeURIComponent(id)}/status`,
      payload,
    );
    return { turf: response.data, message: response.message };
  },
};
