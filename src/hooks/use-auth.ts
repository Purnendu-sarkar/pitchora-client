"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-client";
import { authApi } from "@/lib/auth-api";
import { queryKeys } from "@/lib/query-keys";
import { roleHomePath, safeNextPath, type User } from "@/types/auth";

export function useAuth() {
  const query = useQuery<User | null>({
    queryKey: queryKeys.auth.me(),
    queryFn: async () => {
      try {
        return await authApi.getMe();
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null;
        }
        throw error;
      }
    },
    staleTime: 60 * 1000,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403)
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const user = query.data ?? null;

  return {
    user,
    isLoading: query.isPending,
    isAuthenticated: Boolean(user),
    error: query.error,
  };
}

export function useLogin(nextPath?: string | null) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      toast.success(`Welcome back, ${user.name}`);
      const destination = safeNextPath(nextPath) ?? roleHomePath(user.role);
      router.replace(destination);
    },
  });
}

export function useRegister(nextPath?: string | null) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.auth.me(), user);
      toast.success("Account created! Welcome to Pitchora.");
      const destination = safeNextPath(nextPath) ?? roleHomePath(user.role);
      router.replace(destination);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Signed out");
      router.replace("/login");
    },
    onError: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });
}
