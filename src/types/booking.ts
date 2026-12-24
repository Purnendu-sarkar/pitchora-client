import type { SportType } from "@/types/turf";

export type BookingStatus =
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "CONFIRMED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED"
  | "EXPIRED";

export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type AvailabilitySlotStatus = "AVAILABLE" | "BOOKED" | "PAST";

export interface AvailabilitySlot {
  startHour: number;
  endHour: number;
  pricePerHour: number;
  status: AvailabilitySlotStatus;
}

export interface TurfAvailability {
  date: string;
  slots: AvailabilitySlot[];
}

export interface BookingTurfSummary {
  id: string;
  name: string;
  slug: string;
  area: string;
  address: string;
  sportType: SportType;
  ownerId: string;
  images?: Array<{
    id: string;
    url: string;
  }>;
  owner: {
    id: string;
    name: string;
  };
}

export interface BookingPlayerSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
  phone?: string | null;
  email?: string;
}

export interface Booking {
  id: string;
  playerId: string;
  turfId: string;
  bookingDate: string;
  startHour: number;
  endHour: number;
  pricePerHour: number;
  totalPrice: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  teamName: string | null;
  note: string | null;
  holdExpiresAt: string | null;
  approvedAt: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  cancelReason: string | null;
  createdAt: string;
  updatedAt: string;
  hasReview: boolean;
  myReview?: {
    id: string;
    rating: number;
    comment: string | null;
  } | null;
  turf: BookingTurfSummary;
  player: BookingPlayerSummary;
}

export interface CreateBookingPayload {
  turfSlug: string;
  bookingDate: string;
  startHour: number;
  teamName?: string;
  note?: string;
}

export interface MyBookingsQuery {
  status?: BookingStatus;
  page?: number;
  limit?: number;
}

export interface OwnerBookingsQuery {
  status?: BookingStatus;
  date?: string;
  page?: number;
  limit?: number;
}

export interface BookingReasonPayload {
  reason?: string;
}
