"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { turfApi } from "@/lib/turf-api";
import type {
  AdminTurfsQuery,
  CreateTurfPayload,
  ModerateTurfPayload,
  MyTurfsQuery,
  PublicTurfQuery,
  UpdateTurfPayload,
} from "@/types/turf";

export function useTurfs(params: PublicTurfQuery = {}) {
  return useQuery({
    queryKey: queryKeys.turfs.list(params),
    queryFn: () => turfApi.getPublicTurfs(params),
    placeholderData: keepPreviousData,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 400) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useTurf(slug: string) {
  return useQuery({
    queryKey: queryKeys.turfs.detail(slug),
    queryFn: () => turfApi.getPublicTurfBySlug(slug),
    enabled: Boolean(slug),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useMyTurfs(params: MyTurfsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.turfs.mine(params),
    queryFn: () => turfApi.getMyTurfs(params),
    placeholderData: keepPreviousData,
  });
}

export function useMyTurf(id: string) {
  return useQuery({
    queryKey: queryKeys.turfs.mineDetail(id),
    queryFn: () => turfApi.getMyTurfById(id),
    enabled: Boolean(id),
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
}

export function useAdminTurfs(params: AdminTurfsQuery = {}) {
  return useQuery({
    queryKey: queryKeys.turfs.adminList(params),
    queryFn: () => turfApi.getAdminTurfs(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateTurf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTurfPayload) => turfApi.createTurf(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useUpdateTurf(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateTurfPayload) => turfApi.updateTurf(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.turfs.mineDetail(id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}

export function useDeleteTurf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => turfApi.deleteTurf(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
    },
  });
}

export function useUploadTurfImages(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files: File[]) => turfApi.uploadTurfImages(id, files),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.turfs.mineDetail(id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
    },
  });
}

export function useDeleteTurfImage(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (imageId: string) => turfApi.deleteTurfImage(id, imageId),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.turfs.mineDetail(id), updated);
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
    },
  });
}

export function useModerateTurf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ModerateTurfPayload;
    }) => turfApi.moderateTurf(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.turfs.all });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.notifications.all,
      });
    },
  });
}
