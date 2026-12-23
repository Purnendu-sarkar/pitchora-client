import { apiClient, type ApiResponse } from "@/lib/api-client";
import type {
  AdminPaymentsPayload,
  AdminPaymentsQuery,
  OwnerPaymentsPayload,
  PaymentRecord,
  PaymentsListQuery,
} from "@/types/payment";
import type { PaginatedResponse, PaginationMeta } from "@/types/turf";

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

export interface WrappedPaginatedResponse<TData> {
  success: boolean;
  message: string;
  data: TData;
  meta: PaginationMeta;
}

export const paymentApi = {
  initiatePayment: async (
    bookingId: string,
  ): Promise<{ gatewayUrl: string; transactionId: string }> => {
    const response = await apiClient.post<
      ApiResponse<{ gatewayUrl: string; transactionId: string }>
    >("/payments/initiate", { bookingId });
    return response.data;
  },

  getMyPayments: (params: PaymentsListQuery = {}) =>
    apiClient.get<PaginatedResponse<PaymentRecord>>(
      `/payments/mine${buildQueryString({ ...params })}`,
    ),

  getOwnerPayments: (params: PaymentsListQuery = {}) =>
    apiClient.get<WrappedPaginatedResponse<OwnerPaymentsPayload>>(
      `/payments/owner${buildQueryString({ ...params })}`,
    ),

  getAdminPayments: (params: AdminPaymentsQuery = {}) =>
    apiClient.get<WrappedPaginatedResponse<AdminPaymentsPayload>>(
      `/admin/payments${buildQueryString({ ...params })}`,
    ),
};

export function getInvoiceDownloadUrl(bookingId: string): string {
  return `/api/v1/bookings/${encodeURIComponent(bookingId)}/invoice`;
}
