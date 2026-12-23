import { apiClient, type ApiResponse } from "@/lib/api-client";
import type { User } from "@/types/auth";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: "PLAYER" | "TURF_OWNER";
}

type AuthUserResponse = ApiResponse<{ user: User } | User>;

function extractUser(response: AuthUserResponse): User {
  const data = response.data;
  if ("user" in data) {
    return data.user;
  }
  return data;
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<User> => {
    const response = await apiClient.post<AuthUserResponse>(
      "/auth/login",
      payload,
    );
    return extractUser(response);
  },

  register: async (payload: RegisterPayload): Promise<User> => {
    const response = await apiClient.post<AuthUserResponse>(
      "/auth/register",
      payload,
    );
    return extractUser(response);
  },

  logout: async (): Promise<void> => {
    await apiClient.post<ApiResponse<null>>("/auth/logout");
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<AuthUserResponse>("/auth/me");
    return extractUser(response);
  },
};
