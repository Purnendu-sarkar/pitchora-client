const DHAKA_TIMEZONE = "Asia/Dhaka";
const DHAKA_UTC_OFFSET_HOURS = 6;

const dhakaPartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: DHAKA_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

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

export function formatSlotRange(startHour: number, endHour: number): string {
  const normStart = ((startHour % 24) + 24) % 24;
  const normEnd = ((endHour % 24) + 24) % 24;
  const startPeriod = normStart >= 12 ? "PM" : "AM";
  const endPeriod = normEnd >= 12 ? "PM" : "AM";
  const startDisplay = normStart % 12 === 0 ? 12 : normStart % 12;
  const endDisplay = normEnd % 12 === 0 ? 12 : normEnd % 12;

  if (startPeriod === endPeriod) {
    return `${startDisplay}:00–${endDisplay}:00 ${endPeriod}`;
  }
  return `${startDisplay}:00 ${startPeriod}–${endDisplay}:00 ${endPeriod}`;
}

export function formatDate(dateString: string): string {
  const iso = dateString.length === 10 ? `${dateString}T00:00:00.000Z` : dateString;
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: dateString.length === 10 ? "UTC" : DHAKA_TIMEZONE,
  });
}

export function getDhakaTodayYmd(now: Date = new Date()): string {
  const parts = dhakaPartsFormatter.formatToParts(now);
  const byType = new Map(parts.map((part) => [part.type, part.value]));
  return `${byType.get("year")}-${byType.get("month")}-${byType.get("day")}`;
}

export interface DhakaDayOption {
  dateStr: string;
  dayLabel: string;
  dateLabel: string;
}

export function getNextDhakaDates(days = 14): DhakaDayOption[] {
  const todayStr = getDhakaTodayYmd();
  const [y, m, d] = todayStr.split("-").map(Number);
  const result: DhakaDayOption[] = [];

  for (let offset = 0; offset < days; offset += 1) {
    const utcDate = new Date(Date.UTC(y!, m! - 1, d! + offset));
    const dateStr = utcDate.toISOString().slice(0, 10);
    const dayLabel =
      offset === 0
        ? "Today"
        : offset === 1
          ? "Tomorrow"
          : utcDate.toLocaleDateString("en-US", {
              weekday: "short",
              timeZone: "UTC",
            });
    const dateLabel = utcDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    result.push({ dateStr, dayLabel, dateLabel });
  }

  return result;
}

export function isSlotEndedInDhaka(
  bookingDate: string,
  endHour: number,
  now: Date = new Date(),
): boolean {
  const [y, m, d] = bookingDate.split("-").map(Number);
  const slotEndUtcMs = Date.UTC(
    y!,
    m! - 1,
    d!,
    endHour - DHAKA_UTC_OFFSET_HOURS,
    0,
    0,
    0,
  );
  return now.getTime() >= slotEndUtcMs;
}

export function formatHoldRemaining(holdExpiresAt: string | null): string | null {
  if (!holdExpiresAt) return null;
  const diffMs = new Date(holdExpiresAt).getTime() - Date.now();
  if (diffMs <= 0) return "Expired";

  const totalMinutes = Math.ceil(diffMs / 60_000);
  if (totalMinutes < 60) {
    return `${totalMinutes} min`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffSec = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(isoDate);
}
