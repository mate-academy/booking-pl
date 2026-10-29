import { expect, test } from "@playwright/test";
import { bookProperty, KYIV_FLEXIBLE, KYIV_STRICT, money, NEW_YORK_FLEXIBLE, NEW_YORK_STRICT } from "./helpers";

test.describe("anulowanie rezerwacji", () => {
  test("gość anuluje rezerwację flexible 10 dni przed przyjazdem: 100% kosztu pobytu", async ({ page }) => {
    await bookProperty(page, KYIV_FLEXIBLE, { checkInInDays: 10, nights: 2 });

    await page.getByRole("button", { name: "Anuluj rezerwację" }).click();

    await expect(page.getByTestId("booking-status")).toHaveText("Anulowano, środki zwrócone");
    await expect(page.getByTestId("refund-amount")).toHaveText(money(2 * KYIV_FLEXIBLE.nightlyRateMinor, "zł"));
  });

  test("gość anuluje rezerwację strict 10 dni przed przyjazdem: 50% kosztu pobytu", async ({ page }) => {
    await bookProperty(page, KYIV_STRICT, { checkInInDays: 10, nights: 2 });

    await page.getByRole("button", { name: "Anuluj rezerwację" }).click();

    await expect(page.getByTestId("booking-status")).toHaveText("Anulowano, środki zwrócone");
    await expect(page.getByTestId("refund-amount")).toHaveText(money(KYIV_STRICT.nightlyRateMinor, "zł"));
  });

  test("gość anuluje rezerwację strict 3 dni przed przyjazdem: bez zwrotu", async ({ page }) => {
    await bookProperty(page, NEW_YORK_STRICT, { checkInInDays: 3, nights: 1 });

    await page.getByRole("button", { name: "Anuluj rezerwację" }).click();

    await expect(page.getByTestId("booking-status")).toHaveText("Anulowano");
    await expect(page.getByTestId("refund-amount")).toHaveText(money(0, "USD"));
  });

  test("gość w New York anuluje rezerwację flexible 5 dni przed przyjazdem: 100%", async ({ page }) => {
    await bookProperty(page, NEW_YORK_FLEXIBLE, { checkInInDays: 5, nights: 3 });

    await page.getByRole("button", { name: "Anuluj rezerwację" }).click();

    await expect(page.getByTestId("booking-status")).toHaveText("Anulowano, środki zwrócone");
    await expect(page.getByTestId("refund-amount")).toHaveText(money(3 * NEW_YORK_FLEXIBLE.nightlyRateMinor, "USD"));
  });
});
