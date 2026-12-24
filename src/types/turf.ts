export type SportType = "FOOTBALL" | "CRICKET" | "BADMINTON" | "MULTI_SPORT";
export type TurfStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
export type TurfSort = "newest" | "price_asc" | "price_desc" | "name_asc";

export interface TurfImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface TurfOwnerSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
  email?: string;
}

export interface Turf {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  sportType: SportType;
  area: string;
  address: string;
  city: string;
  pricePerHour: number;
  openingHour: number;
  closingHour: number;
  amenities: string[];
  status: TurfStatus;
  rejectionReason: string | null;
  images: TurfImage[];
  owner: TurfOwnerSummary;
  bookingCount?: number;
  avgRating: number | null;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface PublicTurfQuery {
  search?: string;
  area?: string;
  sportType?: SportType;
  minPrice?: number;
  maxPrice?: number;
  sort?: TurfSort;
  page?: number;
  limit?: number;
}

export interface MyTurfsQuery {
  status?: TurfStatus;
  page?: number;
  limit?: number;
}

export interface AdminTurfsQuery {
  status?: TurfStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateTurfPayload {
  name: string;
  description: string;
  sportType: SportType;
  area: string;
  address: string;
  city?: string;
  pricePerHour: number;
  openingHour: number;
  closingHour: number;
  amenities: string[];
}

export type UpdateTurfPayload = Partial<CreateTurfPayload>;

export interface ModerateTurfPayload {
  status: "APPROVED" | "REJECTED" | "SUSPENDED";
  rejectionReason?: string;
}

// Static list matching the seeded Dhaka areas until a dedicated areas endpoint exists
export const DHAKA_AREAS = [
  "Mirpur",
  "Uttara",
  "Dhanmondi",
  "Mohammadpur",
  "Bashundhara R/A",
  "Badda",
  "Banani",
  "Jatrabari",
] as const;

export const SPORT_TYPE_LABELS: Record<SportType, string> = {
  FOOTBALL: "Football",
  CRICKET: "Cricket",
  BADMINTON: "Badminton",
  MULTI_SPORT: "Multi-Sport",
};

export const TURF_SORT_LABELS: Record<TurfSort, string> = {
  newest: "Newest",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
  name_asc: "Name: A–Z",
};
