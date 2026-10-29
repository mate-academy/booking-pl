import { makeBooking } from "../testing/factories";
import { calculateRefund } from "./refund";

const property = { timezone: "Europe/Kyiv", checkInTime: "15:00:00" };

it("flexible: 0, jeśli do przyjazdu w czasie lokalnym zostało mniej niż 24 godz.", () => {
  const booking = makeBooking({
    policy: "flexible",
    checkInDate: "2026-10-04",
    accommodationMinor: 840000,
  });
  // przyjazd 04.10 o 15:00 czasu kijowskiego (12:00 UTC), do przyjazdu 23 godz.
  const cancelledAt = new Date("2026-10-03T13:00:00Z");
  expect(calculateRefund(booking, property, cancelledAt).share).toBe(0);
});

// Granice są liczone od godziny przyjazdu w czasie lokalnym obiektu.
// Anulowanie godzinę przed granicą i godzinę po niej.
const kyiv = { timezone: "Europe/Kyiv", checkInTime: "15:00:00" }; // 04.10 15:00 = 12:00 UTC
const newYork = { timezone: "America/New_York", checkInTime: "16:00:00" }; // 04.10 16:00 = 20:00 UTC

describe.each([
  // policy, obiekt, anulowano (UTC), do przyjazdu, oczekiwany udział
  ["flexible", "Kyiv", kyiv, "2026-10-03T11:00:00Z", "25 godz.", 1],
  ["flexible", "Kyiv", kyiv, "2026-10-03T13:00:00Z", "23 godz.", 0],
  ["flexible", "New York", newYork, "2026-10-03T19:00:00Z", "25 godz.", 1],
  ["flexible", "New York", newYork, "2026-10-03T21:00:00Z", "23 godz.", 0],
  ["strict", "Kyiv", kyiv, "2026-09-27T11:00:00Z", "7 dni 1 godz.", 0.5],
  ["strict", "Kyiv", kyiv, "2026-09-27T13:00:00Z", "6 dni 23 godz.", 0],
  ["strict", "New York", newYork, "2026-09-27T19:00:00Z", "7 dni 1 godz.", 0.5],
  ["strict", "New York", newYork, "2026-09-27T21:00:00Z", "6 dni 23 godz.", 0],
  ["moderate", "Kyiv", kyiv, "2026-10-02T11:00:00Z", "49 godz.", 1],
  ["moderate", "Kyiv", kyiv, "2026-10-02T13:00:00Z", "47 godz.", 0.5],
  ["moderate", "Kyiv", kyiv, "2026-10-04T11:00:00Z", "1 godz.", 0.5],
  ["moderate", "Kyiv", kyiv, "2026-10-04T13:00:00Z", "−1 godz. (po przyjeździe)", 0],
  ["moderate", "New York", newYork, "2026-10-02T19:00:00Z", "49 godz.", 1],
  ["moderate", "New York", newYork, "2026-10-02T21:00:00Z", "47 godz.", 0.5],
  ["moderate", "New York", newYork, "2026-10-04T21:00:00Z", "−1 godz. (po przyjeździe)", 0],
] as const)("%s, %s", (policy, _city, prop, cancelledAtIso, before, share) => {
  it(`anulowano ${cancelledAtIso}, do przyjazdu ${before} → udział ${share}`, () => {
    const booking = makeBooking({ policy, checkInDate: "2026-10-04", accommodationMinor: 840000 });
    const decision = calculateRefund(booking, prop, new Date(cancelledAtIso));
    expect(decision).toEqual({ share, amountMinor: 840000 * share });
  });
});

// „Co najmniej N godz. wcześniej”: dokładnie na granicy zwrot nadal obowiązuje.
it.each([
  ["flexible", "2026-10-03T12:00:00Z", "24 godz.", 1],
  ["moderate", "2026-10-02T12:00:00Z", "48 godz.", 1],
  ["strict", "2026-09-27T12:00:00Z", "7 dni", 0.5],
] as const)("%s, Kyiv: dokładnie na granicy (anulowano %s, do przyjazdu %s) → udział %s", (policy, cancelledAtIso, _before, share) => {
  const booking = makeBooking({ policy, checkInDate: "2026-10-04", accommodationMinor: 840000 });
  expect(calculateRefund(booking, kyiv, new Date(cancelledAtIso)).share).toBe(share);
});

it("moderate: anulowanie 45,5 godz. przed przyjazdem → 50%, 4 200,00 zł", () => {
  const booking = makeBooking({
    policy: "moderate",
    checkInDate: "2026-10-04",
    accommodationMinor: 840000,
    serviceFeeMinor: 105000,
  });
  // przyjazd 04.10 o 15:00 czasu kijowskiego (12:00 UTC)
  const decision = calculateRefund(booking, kyiv, new Date("2026-10-02T14:30:00Z"));
  expect(decision).toEqual({ share: 0.5, amountMinor: 420000 });
});

it("opłata serwisowa nie jest zwracana: udział liczy się tylko od kosztu pobytu", () => {
  const booking = makeBooking({
    policy: "flexible",
    checkInDate: "2026-10-04",
    accommodationMinor: 840000,
    serviceFeeMinor: 105000,
  });
  const decision = calculateRefund(booking, kyiv, new Date("2026-09-24T12:00:00Z"));
  expect(decision.amountMinor).toBe(840000);
});
