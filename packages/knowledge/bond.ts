// 起息日估值，完整计息年度，年付息、年复利。所有期限使用同一折现率。
export const bond = { face: 10000, coupon: 0.0162, years: 3 };

export function payments(rate: number) {
  const { face, coupon, years } = bond;
  return Array.from({ length: years }, (_, index) => {
    const year = index + 1;
    const amount = face * coupon + (year === years ? face : 0);
    return { year, amount, present: amount / (1 + rate) ** year };
  });
}

export function price(rate: number) {
  return payments(rate).reduce((total, payment) => total + payment.present, 0);
}
