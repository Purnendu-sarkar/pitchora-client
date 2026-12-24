import type { Role, User, UserStatus } from "@/types/auth";
import type { Booking, BookingStatus, PaymentStatus } from "@/types/booking";
import type { PaymentAttemptStatus, PaymentRecord } from "@/types/payment";
import type { PaginationMeta, SportType, TurfStatus } from "@/types/turf";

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

export interface AdminUserPlayerStats {
  bookingsSummary: {
    total: number;
    byStatus: Record<string, number>;
  };
  recentBookings: Array<{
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
  }>;
  paymentsSummary: {
    totalPaid: number;
  };
  recentPayments: Array<{
    id: string;
    transactionId: string;
    amount: number;
    status: PaymentAttemptStatus;
    paidAt: string | null;
    createdAt: string;
    turfName: string;
  }>;
  wishlistCount: number;
  wishlistTurfs: Array<{
    id: string;
    name: string;
    slug: string;
    area: string;
    pricePerHour: number;
    thumbUrl: string | null;
  }>;
  reviewsSummary: {
    count: number;
    avgRating: number | null;
  };
  recentReviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    turf: {
      name: string;
      slug: string;
    };
  }>;
}

export interface AdminUserOwnerStats {
  turfCount: number;
  turfs: Array<{
    id: string;
    name: string;
    slug: string;
    area: string;
    sportType: SportType;
    pricePerHour: number;
    status: TurfStatus;
    thumbUrl: string | null;
    bookingsCount: number;
  }>;
  bookingsSummary: {
    total: number;
    byStatus: Record<string, number>;
  };
  earningsTotal: number;
}

export interface AdminUserAdminStats {
  bookingsCount: number;
  reviewsCount: number;
  turfsCount: number;
}

export interface AdminUserDetailsResult {
  user: User;
  playerStats: AdminUserPlayerStats | null;
  ownerStats: AdminUserOwnerStats | null;
  adminStats: AdminUserAdminStats | null;
}
