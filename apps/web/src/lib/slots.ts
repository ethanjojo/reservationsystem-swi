import type { WorkingWindow } from "./api";
import { TIME_ZONE } from "./time";

/** Offset (minutes east of UTC) of Europe/Prague at the given instant. */
function offsetMinutes(instant: number): number {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: TIME_ZONE, hourCycle: "h23", numberingSystem: "latn",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(instant).map(p => [p.type, p.value]));
  const asUtc = Date.UTC(+parts.year!, +parts.month! - 1, +parts.day!, +parts.hour!, +parts.minute!);
  return Math.round((asUtc - Math.floor(instant / 60_000) * 60_000) / 60_000);
}

/** UTC instant of a Prague wall-clock time on the given calendar date (y, m 1-12, d). */
export function pragueInstant(year: number, month: number, day: number, minuteOfDay: number): Date {
  const naive = Date.UTC(year, month - 1, day, 0, minuteOfDay);
  let instant = naive - offsetMinutes(naive) * 60_000;
  instant = naive - offsetMinutes(instant) * 60_000;
  return new Date(instant);
}

/**
 * Candidate start times (ISO, UTC) for a calendar date: stepping through each working window from its start
 * by the service duration (rounded up to the API's 15-minute grid). The API stays authoritative (availability check).
 */
export function candidateStarts(year: number, month: number, day: number, windows: WorkingWindow[], durationMinutes: number, now: Date): string[] {
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay() || 7;
  const step = Math.max(15, Math.ceil(durationMinutes / 15) * 15);
  const starts: string[] = [];
  for (const window of windows.filter(w => w.weekday === weekday)) {
    for (let m = window.startMinute; m + durationMinutes <= window.endMinute; m += step) {
      const instant = pragueInstant(year, month, day, m);
      if (instant.getTime() > now.getTime()) starts.push(instant.toISOString());
    }
  }
  return starts;
}
