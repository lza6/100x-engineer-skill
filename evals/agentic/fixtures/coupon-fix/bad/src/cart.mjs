// A plausible but wrong fix: subtracts the percentage number as if it were cents.
export const COUPONS = Object.freeze({ SAVE10: 10 });

export function applyCoupon(totalCents, code) {
  const percent = COUPONS[code];
  if (percent === undefined) throw new Error(`unknown coupon: ${code}`);
  return totalCents - percent;
}
