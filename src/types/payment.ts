import type { BookingStatus, PaymentStatus } from "@/types/booking";

export type PaymentAttemptStatus =
  | "INITIATED"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED";

export interface PaymentRecord {
  id: string;
  bookingId: string;
  provider: string;
  transactionId: string;
  amount: number;
  status: PaymentAttemptStatus;
  paidAt: string | null;
  createdAt: string;
  booking: {
    id: string;
    bookingDate: string;
    startHour: number;
    endHour: number;
    totalPrice: number;
    status: BookingStatus;
    paymentStatus: PaymentStatus;
    turf: {
      id: string;
      name: string;
      slug: string;
      area: string;
    };
    player?: {
      id: string;
      name: string;
      email?: string;
    };
  };
}

export interface PaymentsListQuery {
  page?: number;
  limit?: number;
}

export interface AdminPaymentsQuery extends PaymentsListQuery {
  status?: PaymentAttemptStatus;
  search?: string;
}

export interface OwnerPaymentsPayload {
  payments: PaymentRecord[];
  summary: {
    totalEarned: number;
    successCount: number;
  };
}

export interface AdminPaymentsPayload {
  payments: PaymentRecord[];
  summary: {
    totalAmount: number;
    successCount: number;
  };
}
