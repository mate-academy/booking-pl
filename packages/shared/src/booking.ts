// Wspólne typy rezerwacji dla apps/api i apps/web.

export type CancellationPolicy = "flexible" | "moderate" | "strict";

export type BookingStatus = "confirmed" | "cancelled" | "refunded";
