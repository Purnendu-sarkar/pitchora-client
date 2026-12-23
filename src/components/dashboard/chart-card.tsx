"use client";

import { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ChartCardProps<T extends object> {
  title: string;
  description?: string;
  data: T[];
  xKey: keyof T & string;
  dataKey: keyof T & string;
  variant?: "area" | "bar";
  valueFormatter?: (value: number) => string;
  seriesLabel?: string;
  isPending?: boolean;
}

function ChartTooltipContent({
  active,
  payload,
  label,
  seriesLabel,
  valueFormatter,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: unknown }>;
  label?: string | number;
  seriesLabel: string;
  valueFormatter: (value: number) => string;
}) {
  if (!active || !payload?.length) {
    return null;
  }

  const raw = payload[0]?.value;
  const numericValue = Array.isArray(raw)
    ? Number(raw[0] ?? 0)
    : Number(raw ?? 0);

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-foreground">{String(label ?? "")}</p>
      <p className="mt-0.5 text-muted-foreground">
        {seriesLabel}:{" "}
        <span className="font-semibold text-primary">
          {valueFormatter(Number.isFinite(numericValue) ? numericValue : 0)}
        </span>
      </p>
    </div>
  );
}

export function ChartCard<T extends object>({
  title,
  description,
  data,
  xKey,
  dataKey,
  variant = "area",
  valueFormatter = (value) => String(value),
  seriesLabel = "Total",
  isPending = false,
}: ChartCardProps<T>) {
  const gradientId = useId();

  const chartData = useMemo(
    () =>
      data.map((item) => ({
        x: String(item[xKey] ?? ""),
        y: Number(item[dataKey] ?? 0),
      })),
    [data, dataKey, xKey],
  );

  return (
    <Card className="border border-border shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : (
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              {variant === "bar" ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="x"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={52}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    tickFormatter={(v) => valueFormatter(Number(v))}
                  />
                  <Tooltip
                    cursor={{ fill: "#f1f5f9" }}
                    content={(tooltipProps) => (
                      <ChartTooltipContent
                        active={tooltipProps.active}
                        payload={tooltipProps.payload}
                        label={tooltipProps.label}
                        seriesLabel={seriesLabel}
                        valueFormatter={valueFormatter}
                      />
                    )}
                  />
                  <Bar
                    dataKey="y"
                    fill="#16a34a"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="x"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={60}
                    tick={{ fill: "#64748b", fontSize: 12 }}
                    tickFormatter={(v) => valueFormatter(Number(v))}
                  />
                  <Tooltip
                    content={(tooltipProps) => (
                      <ChartTooltipContent
                        active={tooltipProps.active}
                        payload={tooltipProps.payload}
                        label={tooltipProps.label}
                        seriesLabel={seriesLabel}
                        valueFormatter={valueFormatter}
                      />
                    )}
                  />
                  <Area
                    type="monotone"
                    dataKey="y"
                    stroke="#16a34a"
                    strokeWidth={2.25}
                    fill={`url(#${gradientId})`}
                    activeDot={{
                      r: 5,
                      fill: "#0f172a",
                      stroke: "#ffffff",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
