import { DateTime } from "luxon";

/**
 * Moment w strefie czasowej obiektu → bezwzględny moment w czasie.
 *
 * date: "YYYY-MM-DD", time: "HH:mm:ss" w czasie lokalnym,
 * timezone: strefa IANA obiektu, np. "Europe/Kyiv".
 */
export function toPropertyInstant(date: string, time: string, timezone: string): Date {
  const local = DateTime.fromISO(`${date}T${time}`, { zone: timezone });
  if (!local.isValid) {
    throw new RangeError(
      `Nieprawidłowy moment: ${date} ${time} ${timezone} (${local.invalidReason ?? "unknown"})`,
    );
  }
  return local.toJSDate();
}

/** Dzisiejsza data ("YYYY-MM-DD") w strefie obiektu, przesunięta o days dni. */
export function propertyDate(timezone: string, days = 0, now: Date = new Date()): string {
  return DateTime.fromJSDate(now, { zone: timezone }).plus({ days }).toISODate() ?? "";
}
