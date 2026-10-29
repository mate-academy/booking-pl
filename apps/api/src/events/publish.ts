import type { Db } from "../db";

export type EventType = "booking.created";

/** Publikuje zdarzenie w outbox. Serwis powiadomień odbiera je stamtąd. */
export function eventPublisher(db: Db) {
  return async function publishEvent(type: EventType, payload: Record<string, unknown>): Promise<void> {
    await db.events.insert(type, payload);
  };
}
