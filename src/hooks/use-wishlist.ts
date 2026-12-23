"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import { wishlistApi, type WishlistQuery } from "@/lib/wishlist-api";

export function useWishlist(params: WishlistQuery = {}) {
  return useQuery({
    queryKey: queryKeys.wishlist.list(params),
    queryFn: () => wishlistApi.getWishlist(params),
    placeholderData: keepPreviousData,
  });
}

export function useWishlistIds(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.wishlist.ids(),
    queryFn: () => wishlistApi.getWishlistIds(),
    enabled,
    staleTime: 60 * 1000,
  });
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      turfId,
      wishlisted,
    }: {
      turfId: string;
      wishlisted: boolean;
    }) =>
      wishlisted ? wishlistApi.remove(turfId) : wishlistApi.add(turfId),
    onMutate: async ({ turfId, wishlisted }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.wishlist.ids() });
      const previousIds = queryClient.getQueryData<string[]>(
        queryKeys.wishlist.ids(),
      );

      queryClient.setQueryData<string[]>(queryKeys.wishlist.ids(), (current) => {
        const list = current ?? [];
        if (wishlisted) {
          return list.filter((id) => id !== turfId);
        }
        return list.includes(turfId) ? list : [turfId, ...list];
      });

      return { previousIds };
    },
    onError: (err, _vars, context) => {
      if (context?.previousIds !== undefined) {
        queryClient.setQueryData(queryKeys.wishlist.ids(), context.previousIds);
      }
      toast.error(
        err instanceof Error ? err.message : "Could not update wishlist.",
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.wishlist.all });
    },
  });
}
