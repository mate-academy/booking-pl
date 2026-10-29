import { cancellationService } from "@api/cancellation/service";
import type { Db } from "@api/db";
import { ConflictError } from "@api/errors";
import { startTestDb, type TestDb } from "../helpers/db";
import { seedBooking } from "../helpers/seed";
import { payLinkStub } from "../stubs/payLinkStub";

let testDb: TestDb;
let db: Db;

beforeAll(async () => {
  testDb = await startTestDb();
  db = testDb.db;
});

afterAll(async () => {
  await testDb.stop();
});

it("anulowanie zwraca środki i aktualizuje status", async () => {
  const booking = await seedBooking(db, { policy: "flexible", checkInInDays: 10 });
  await cancellationService(db, payLinkStub()).cancelBooking(booking.id);
  const updated = await db.bookings.findById(booking.id);
  expect(updated.status).toBe("refunded");
});

it("zwrot kwoty w jednostkach drobnych, klucz idempotencji z rezerwacji", async () => {
  const booking = await seedBooking(db, { policy: "strict", checkInInDays: 10 });
  const payLink = payLinkStub();
  const create = jest.spyOn(payLink.refunds, "create");

  await cancellationService(db, payLink).cancelBooking(booking.id);

  expect(create).toHaveBeenCalledWith({
    paymentId: booking.paymentId,
    amountMinor: booking.accommodationMinor / 2,
    idempotencyKey: `cancel-${booking.id}`,
  });
  const updated = await db.bookings.findById(booking.id);
  expect(updated.refundAmountMinor).toBe(booking.accommodationMinor / 2);
  expect(updated.refundId).toBe(`rf_cancel-${booking.id}`);
});

it("bez zwrotu: status cancelled, PayLink nie jest wywoływany", async () => {
  const booking = await seedBooking(db, { policy: "strict", checkInInDays: 3 });
  const payLink = payLinkStub();
  const create = jest.spyOn(payLink.refunds, "create");

  await cancellationService(db, payLink).cancelBooking(booking.id);

  expect(create).not.toHaveBeenCalled();
  const updated = await db.bookings.findById(booking.id);
  expect(updated.status).toBe("cancelled");
  expect(updated.refundAmountMinor).toBe(0);
});

it("ponowne anulowanie jest odrzucane", async () => {
  const booking = await seedBooking(db, { policy: "flexible", checkInInDays: 10 });
  const service = cancellationService(db, payLinkStub());
  await service.cancelBooking(booking.id);

  await expect(service.cancelBooking(booking.id)).rejects.toBeInstanceOf(ConflictError);
});
