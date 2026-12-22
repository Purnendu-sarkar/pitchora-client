"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiClient, type ApiResponse } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";

interface HealthPayload {
  status: string;
  uptime: number;
  timestamp: string;
}

export function ApiStatusIndicator() {
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: queryKeys.health.status(),
    queryFn: () => apiClient.get<ApiResponse<HealthPayload>>("/health"),
  });

  if (isPending) {
    return <LoadingState rows={2} />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Backend API unreachable"
        message={
          error instanceof Error
            ? error.message
            : "Could not reach /api/v1/health."
        }
        onRetry={() => void refetch()}
        retryLabel="Retry connection"
        isRetrying={isFetching}
      />
    );
  }

  const health = data.data;

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <CheckCircle2 className="size-4 text-primary" />
              API Connection
            </CardTitle>
            <Badge className="bg-primary/10 text-primary border border-primary/20">
              Connected
            </Badge>
          </div>
          <CardDescription>{data.message}</CardDescription>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
        >
          <RefreshCw className={cn("size-3.5", isFetching && "animate-spin")} />
          {isFetching ? "Checking..." : "Refresh"}
        </Button>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-1 gap-4 border-t border-border pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Status
            </dt>
            <dd className="mt-1 font-medium text-foreground">{health.status}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Uptime
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {Math.floor(health.uptime)}s
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Server Time
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {new Date(health.timestamp).toLocaleTimeString()}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}
