// Wspólne typy rezerwacji dla apps/api i apps/web.

export type CancellationPolicy = "flexible" | "strict";

export type BookingStatus = "confirmed" | "cancelled" | "refunded";
