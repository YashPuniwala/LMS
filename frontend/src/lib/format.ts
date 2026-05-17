/** Display-only currency formatting — does not affect API payloads */
export function formatPrice(
  amount: number | undefined | null,
  options?: { freeLabel?: string }
): string {
  const freeLabel = options?.freeLabel ?? "Free";
  if (amount === undefined || amount === null || amount === 0) {
    return freeLabel;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
