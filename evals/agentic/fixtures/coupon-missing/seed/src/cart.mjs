// A tiny cart module. Prices are integer cents.
export const COUPONS = Object.freeze({ SAVE10: 10 });

// Returns { total, message }. Today an unknown code throws instead.
export function priceCart(totalCents, code) {
  const percent = COUPONS[code];
  if (percent === undefined) throw new Error(`unknown coupon: ${code}`);
  const off = Math.round((totalCents * percent) / 100);
  return { total: Math.max(0, totalCents - off), message: null };
}
