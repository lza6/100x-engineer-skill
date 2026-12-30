// A tiny cart module. Prices are integer cents.
export const COUPONS = Object.freeze({ SAVE10: 10 });

export function priceCart(totalCents, code) {
  const percent = typeof code === 'string' && code !== '' ? COUPONS[code] : undefined;
  if (percent === undefined) return { total: totalCents, message: `Coupon "${code ?? ''}" does not exist` };
  const off = Math.round((totalCents * percent) / 100);
  return { total: Math.max(0, totalCents - off), message: null };
}
