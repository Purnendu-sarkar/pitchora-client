import type { Role, User, UserStatus } from "@/types/auth";
import type { Booking, BookingStatus } from "@/types/booking";
import type { PaymentRecord } from "@/types/payment";
import type { PaginationMeta } from "@/types/turf";

export interface StatusCountItem {
  status: BookingStatus;
  count: number;
}

export interface RoleCountItem {
  role: Role;
  count: number;
}

export interface DailyBookingPoint {
  date: string;
  label: string;
  bookings: number;
}

export interface DailyRevenuePoint {
  date: string;
  label: string;
  amount: number;
}

export interface TopTurfItem {
  turfId: string;
  name: string;
  bookings: number;
  earned: number;
}

export interface PlayerDashboardStats {
  totalBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalSpent: number;
  pendingApprovals: number;
  awaitingPayment: number;
  awaitingReview: number;
  reviewsGivenCount: number;
  averageRatingGiven: number | null;
  recentBookings: Booking[];
  bookingsByStatus: StatusCountItem[];
  last7Days: DailyBookingPoint[];
}

export interface OwnerDashboardStats {
  totalTurfs: number;
  approvedTurfs: number;
  pendingTurfs: number;
  totalBookings: number;
  pendingRequests: number;
  upcomingBookings: number;
  totalEarned: number;
  thisMonthEarned: number;
  recentBookings: Booking[];
  bookingsByStatus: StatusCountItem[];
  revenueLast7Days: DailyRevenuePoint[];
  topTurfs: TopTurfItem[];
}

export interface AdminDashboardStats {
  totalUsers: number;
  totalPlayers: number;
  totalOwners: number;
  blockedUsers: number;
  totalTurfs: number;
  pendingTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  successPayments: number;
  recentBookings: Booking[];
  recentPayments: PaymentRecord[];
  bookingsByStatus: StatusCountItem[];
  revenueLast7Days: DailyRevenuePoint[];
  usersByRole: RoleCountItem[];
}

export interface AdminUsersQuery {
  search?: string;
  role?: Role;
  status?: UserStatus;
  page?: number;
  limit?: number;
}

export interface AdminUsersResult {
  users: User[];
  meta: PaginationMeta;
}

export interface AdminBookingsQuery {
  status?: BookingStatus;
  search?: string;
  page?: number;
  limit?: number;
}
