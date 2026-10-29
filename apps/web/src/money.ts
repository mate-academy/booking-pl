const CURRENCY_SUFFIX: Record<string, string> = { PLN: "zł", USD: "USD" };

/** 840000, "PLN" → "8 400,00 zł" */
export function formatMinor(amountMinor: number, currency: string): string {
  const value = (amountMinor / 100).toLocaleString("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value} ${CURRENCY_SUFFIX[currency] ?? currency}`;
}
