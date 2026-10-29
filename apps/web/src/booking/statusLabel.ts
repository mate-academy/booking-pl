import type { BookingStatus } from "@shared/booking";

export function statusLabel(status: BookingStatus): string {
  switch (status) {
    case "confirmed":
      return "Potwierdzono";
    case "cancelled":
      return "Anulowano";
    case "refunded":
      return "Anulowano, środki zwrócone";
  }
}
