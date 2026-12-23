export function formatTaka(amount: number): string {
  return `৳${Math.trunc(amount).toLocaleString("en-US")}`;
}

export function formatHour(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const period = normalized >= 12 ? "PM" : "AM";
  const displayHour = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${displayHour} ${period}`;
}

export function formatHourRange(
  openingHour: number,
  closingHour: number,
): string {
  return `${formatHour(openingHour)} – ${formatHour(closingHour)}`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
