"use client";

import { Compass, RotateCcw, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TurfCard, TurfCardGridSkeleton } from "@/components/turf/turf-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTurfs } from "@/hooks/use-turfs";
import { cn } from "@/lib/utils";
import {
  ALL_TURF_LOCATIONS,
  SPORT_TYPE_LABELS,
  TURF_SORT_LABELS,
  type PublicTurfQuery,
  type SportType,
  type TurfSort,
} from "@/types/turf";

const VALID_SPORTS = new Set<SportType>([
  "FOOTBALL",
  "CRICKET",
  "BADMINTON",
  "MULTI_SPORT",
]);

const VALID_SORTS = new Set<TurfSort>([
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
]);

const ALL_VALUE = "__ALL__";
const DEFAULT_LIMIT = 9;

function parsePositiveInt(raw: string | null): number | undefined {
  if (!raw) return undefined;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0) return undefined;
  return num;
}

export function TurfsCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlSearch = searchParams.get("search") ?? "";
  const urlArea = searchParams.get("area") ?? "";
  const rawSport = searchParams.get("sportType");
  const urlSport: SportType | undefined =
    rawSport && VALID_SPORTS.has(rawSport as SportType)
      ? (rawSport as SportType)
      : undefined;
  const urlMinPrice = parsePositiveInt(searchParams.get("minPrice"));
  const urlMaxPrice = parsePositiveInt(searchParams.get("maxPrice"));
  const rawSort = searchParams.get("sort");
  const urlSort: TurfSort =
    rawSort && VALID_SORTS.has(rawSort as TurfSort)
      ? (rawSort as TurfSort)
      : "newest";
  const parsedPage = parsePositiveInt(searchParams.get("page"));
  const urlPage = parsedPage && parsedPage >= 1 ? parsedPage : 1;

  const urlMinStr = urlMinPrice !== undefined ? String(urlMinPrice) : "";
  const urlMaxStr = urlMaxPrice !== undefined ? String(urlMaxPrice) : "";

  const [searchDraft, setSearchDraft] = useState<{
    base: string;
    value: string;
  } | null>(null);
  const [minPriceDraft, setMinPriceDraft] = useState<{
    base: string;
    value: string;
  } | null>(null);
  const [maxPriceDraft, setMaxPriceDraft] = useState<{
    base: string;
    value: string;
  } | null>(null);

  const searchInput =
    searchDraft && searchDraft.base === urlSearch
      ? searchDraft.value
      : urlSearch;
  const minPriceInput =
    minPriceDraft && minPriceDraft.base === urlMinStr
      ? minPriceDraft.value
      : urlMinStr;
  const maxPriceInput =
    maxPriceDraft && maxPriceDraft.base === urlMaxStr
      ? maxPriceDraft.value
      : urlMaxStr;

  const updateUrlParams = useCallback(
    (updates: Record<string, string | undefined>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      if (resetPage) {
        next.delete("page");
      }

      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Debounce search text (~400ms)
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlSearch) return;

    const timer = setTimeout(() => {
      updateUrlParams({ search: trimmed || undefined }, true);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, updateUrlParams, urlSearch]);

  // Debounce min/max price inputs (~400ms)
  useEffect(() => {
    const nextMin = parsePositiveInt(minPriceInput.trim());
    const nextMax = parsePositiveInt(maxPriceInput.trim());
    if (nextMin === urlMinPrice && nextMax === urlMaxPrice) return;

    const timer = setTimeout(() => {
      updateUrlParams(
        {
          minPrice: nextMin !== undefined ? String(nextMin) : undefined,
          maxPrice: nextMax !== undefined ? String(nextMax) : undefined,
        },
        true,
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [maxPriceInput, minPriceInput, updateUrlParams, urlMaxPrice, urlMinPrice]);

  const queryParams: PublicTurfQuery = useMemo(
    () => ({
      search: urlSearch || undefined,
      area: urlArea || undefined,
      sportType: urlSport,
      minPrice: urlMinPrice,
      maxPrice: urlMaxPrice,
      sort: urlSort,
      page: urlPage,
      limit: DEFAULT_LIMIT,
    }),
    [urlArea, urlMaxPrice, urlMinPrice, urlPage, urlSearch, urlSort, urlSport],
  );

  const { data, isPending, isError, error, refetch, isFetching } =
    useTurfs(queryParams);

  const hasActiveFilters = Boolean(
    urlSearch ||
      urlArea ||
      urlSport ||
      urlMinPrice !== undefined ||
      urlMaxPrice !== undefined ||
      urlSort !== "newest",
  );

  const clearAllFilters = () => {
    setSearchDraft(null);
    setMinPriceDraft(null);
    setMaxPriceDraft(null);
    router.push(pathname, { scroll: false });
  };

  const turfs = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-8">
      {/* Overlapping Filter Card + Quick Sport Pills */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-[0_12px_36px_-18px_rgba(20,54,43,0.2)]">
        {/* Sport quick-filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateUrlParams({ sportType: undefined }, true)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              !urlSport
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-secondary",
            )}
          >
            All sports
          </button>
          {(Object.keys(SPORT_TYPE_LABELS) as SportType[]).map((sport) => {
            const active = urlSport === sport;
            return (
              <button
                key={sport}
                type="button"
                onClick={() =>
                  updateUrlParams(
                    { sportType: active ? undefined : sport },
                    true,
                  )
                }
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-secondary",
                )}
              >
                {SPORT_TYPE_LABELS[sport]}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) =>
                setSearchDraft({ base: urlSearch, value: e.target.value })
              }
              placeholder="Search name, area, address..."
              aria-label="Search turfs"
              className="h-9 rounded-xl bg-background pl-9"
            />
          </div>

          <Select
            value={urlArea || ALL_VALUE}
            onValueChange={(value) => {
              updateUrlParams(
                { area: !value || value === ALL_VALUE ? undefined : value },
                true,
              );
            }}
          >
            <SelectTrigger
              aria-label="Filter by area"
              className="h-9 w-full rounded-xl bg-background"
            >
              <SelectValue>
                {(value: string | null) =>
                  !value || value === ALL_VALUE ? "All areas" : value
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All areas</SelectItem>
              {ALL_TURF_LOCATIONS.map((area) => (
                <SelectItem key={area} value={area}>
                  {area}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={urlSport ?? ALL_VALUE}
            onValueChange={(value) => {
              updateUrlParams(
                {
                  sportType: !value || value === ALL_VALUE ? undefined : value,
                },
                true,
              );
            }}
          >
            <SelectTrigger
              aria-label="Filter by sport"
              className="h-9 w-full rounded-xl bg-background"
            >
              <SelectValue>
                {(value: string | null) =>
                  !value || value === ALL_VALUE
                    ? "All sports"
                    : (SPORT_TYPE_LABELS[value as SportType] ?? "All sports")
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All sports</SelectItem>
              {(Object.keys(SPORT_TYPE_LABELS) as SportType[]).map((sport) => (
                <SelectItem key={sport} value={sport}>
                  {SPORT_TYPE_LABELS[sport]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              value={minPriceInput}
              onChange={(e) =>
                setMinPriceDraft({ base: urlMinStr, value: e.target.value })
              }
              placeholder="Min ৳"
              aria-label="Minimum price per hour"
              className="h-9 rounded-xl bg-background"
            />
            <Input
              type="number"
              min={0}
              value={maxPriceInput}
              onChange={(e) =>
                setMaxPriceDraft({ base: urlMaxStr, value: e.target.value })
              }
              placeholder="Max ৳"
              aria-label="Maximum price per hour"
              className="h-9 rounded-xl bg-background"
            />
          </div>

          <Select
            value={urlSort}
            onValueChange={(value) => {
              updateUrlParams(
                { sort: !value || value === "newest" ? undefined : value },
                true,
              );
            }}
          >
            <SelectTrigger
              aria-label="Sort turfs"
              className="h-9 w-full rounded-xl bg-background"
            >
              <SelectValue>
                {(value: TurfSort | null) =>
                  value ? TURF_SORT_LABELS[value] : TURF_SORT_LABELS.newest
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(TURF_SORT_LABELS) as TurfSort[]).map((sortKey) => (
                <SelectItem key={sortKey} value={sortKey}>
                  {TURF_SORT_LABELS[sortKey]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="font-medium">
            {isPending
              ? "Searching venues..."
              : meta
                ? `${meta.total} ${meta.total === 1 ? "venue" : "venues"} found`
                : ""}
            {isFetching && !isPending ? " · Updating..." : ""}
          </span>

          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={clearAllFilters}
              className="text-primary hover:text-primary"
            >
              <RotateCcw className="size-3.5" />
              Clear all
            </Button>
          ) : null}
        </div>
      </div>

      {/* Results */}
      {isPending ? (
        <TurfCardGridSkeleton count={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load turfs"
          message={
            error instanceof Error ? error.message : "Failed to load turfs."
          }
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<Compass className="size-5" />}
          title="No matching turfs found"
          description={
            hasActiveFilters
              ? "Try broadening your search keywords, area, or price range."
              : "No approved turfs are available right now."
          }
          action={
            hasActiveFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllFilters}
              >
                Clear all filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf) => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
          </div>

          {meta ? (
            <PaginationControls
              meta={meta}
              onPageChange={(nextPage) =>
                updateUrlParams(
                  { page: nextPage <= 1 ? undefined : String(nextPage) },
                  false,
                )
              }
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
