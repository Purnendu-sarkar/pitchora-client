import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  Booking,
  BookingReasonPayload,
  CreateBookingPayload,
  MyBookingsQuery,
  OwnerBookingsQuery,
  TurfAvailability,
} from "@/types/booking";
import type { PaginatedResponse } from "@/types/turf";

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

export const bookingApi = {
  getTurfAvailability: async (
    slug: string,
    date: string,
  ): Promise<TurfAvailability> => {
    const response = await apiClient.get<ApiResponse<TurfAvailability>>(
      `/turfs/${encodeURIComponent(slug)}/availability${buildQueryString({ date })}`,
    );
    return response.data;
  },

  createBooking: async (
    payload: CreateBookingPayload,
  ): Promise<{ booking: Booking; message: string }> => {
    const response = await apiClient.post<ApiResponse<Booking>>(
      "/bookings",
      payload,
    );
    return { booking: response.data, message: response.message };
  },

  getMyBookings: (params: MyBookingsQuery = {}) =>
    apiClient.get<PaginatedResponse<Booking>>(
      `/bookings/mine${buildQueryString({ ...params })}`,
    ),

  getOwnerBookings: (params: OwnerBookingsQuery = {}) =>
    apiClient.get<PaginatedResponse<Booking>>(
      `/bookings/owner${buildQueryString({ ...params })}`,
    ),

  getBookingById: async (id: string): Promise<Booking> => {
    const response = await apiClient.get<ApiResponse<Booking>>(
      `/bookings/${encodeURIComponent(id)}`,
    );
    return response.data;
  },

  approveBooking: async (
    id: string,
  ): Promise<{ booking: Booking; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${encodeURIComponent(id)}/approve`,
    );
    return { booking: response.data, message: response.message };
  },

  rejectBooking: async (
    id: string,
    payload: BookingReasonPayload = {},
  ): Promise<{ booking: Booking; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${encodeURIComponent(id)}/reject`,
      payload,
    );
    return { booking: response.data, message: response.message };
  },

  cancelBooking: async (
    id: string,
    payload: BookingReasonPayload = {},
  ): Promise<{ booking: Booking; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${encodeURIComponent(id)}/cancel`,
      payload,
    );
    return { booking: response.data, message: response.message };
  },

  completeBooking: async (
    id: string,
  ): Promise<{ booking: Booking; message: string }> => {
    const response = await apiClient.patch<ApiResponse<Booking>>(
      `/bookings/${encodeURIComponent(id)}/complete`,
    );
    return { booking: response.data, message: response.message };
  },
};
