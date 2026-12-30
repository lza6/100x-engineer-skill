// A plausible but incomplete fix: it stops throwing, but the message does not name the code.
export const COUPONS = Object.freeze({ SAVE10: 10 });

export function priceCart(totalCents, code) {
  const percent = COUPONS[code];
  if (percent === undefined) return { total: totalCents, message: 'Invalid coupon code' };
  const off = Math.round((totalCents * percent) / 100);
  return { total: Math.max(0, totalCents - off), message: null };
}
