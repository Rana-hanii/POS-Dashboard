/**
 * order-pricing.util.ts — Pure pricing calculations shared by any UI that
 * needs to preview order totals before the backend computes the authoritative
 * `taxCents` / `serviceChargeCents` on order creation.
 *
 * Rates are centralized here so a future menu/tax-policy change only needs
 * one edit instead of a hunt through component templates.
 */

/** Sales tax rate applied to the order subtotal. */
export const TAX_RATE = 0.085;

/** Service charge rate applied to the order subtotal. */
export const SERVICE_CHARGE_RATE = 0.15;

export interface OrderPricingBreakdown {
  readonly subtotalCents: number;
  readonly taxCents: number;
  readonly serviceChargeCents: number;
  readonly totalCents: number;
}

/** Sums `unitPriceCents * quantity` across order line items. */
export function calculateSubtotalCents(
  items: ReadonlyArray<{ unitPriceCents: number; quantity: number }>,
): number {
  return items.reduce(
    (sum, item) => sum + (Number(item.unitPriceCents) || 0) * (Number(item.quantity) || 0),
    0,
  );
}

/** Derives the full tax/service-charge/total breakdown from a subtotal. */
export function calculatePricingBreakdown(subtotalCents: number): OrderPricingBreakdown {
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const serviceChargeCents = Math.round(subtotalCents * SERVICE_CHARGE_RATE);
  return {
    subtotalCents,
    taxCents,
    serviceChargeCents,
    totalCents: subtotalCents + taxCents + serviceChargeCents,
  };
}
