"use client";

import { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
    <div className="rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{String(label ?? "")}</p>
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
    <Card className="rounded-2xl border border-border bg-card shadow-[0_6px_24px_-16px_rgba(20,54,43,0.14)]">
      <CardHeader className="pb-2">
        <CardTitle className="font-serif text-lg font-semibold text-primary">
          {title}
        </CardTitle>
        {description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              {variant === "bar" ? (
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <XAxis
                    dataKey="x"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={48}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    tickFormatter={(v) => valueFormatter(Number(v))}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--secondary)" }}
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
                    fill="var(--olive)"
                    activeBar={{ fill: "var(--primary)" }}
                    radius={[10, 10, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              ) : (
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--lime)"
                        stopOpacity={0.6}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--lime)"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="x"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                    width={60}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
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
                    stroke="var(--olive)"
                    strokeWidth={2.5}
                    fill={`url(#${gradientId})`}
                    activeDot={{
                      r: 5,
                      fill: "var(--primary)",
                      stroke: "var(--lime)",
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
