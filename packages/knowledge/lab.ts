export const tools = {
  compound: {
    label: "复利",
    title: "复利计算器",
    lesson: "compound-interest",
    description: "同样一笔本金，让利息再投入能多积累多少？",
    formula: "本息合计 = 本金 × (1 + 年利率)ⁿ",
    notes: "n 为完整年数。每年末结息并全部再投入，对照线按初始本金计单利。不计税费，无中途存取。",
  },
  discount: {
    label: "现金流折现",
    title: "现金流折现",
    lesson: "present-value",
    description: "把未来一次收款折回今天，看看等待时间的影响。",
    formula: "现值 = 未来收款 ÷ (1 + 年折现率)ⁿ",
    notes: "n 为距离收款的年数。按年复利，折现率固定，只在最后一期收款。",
  },
  bond: {
    label: "债券定价",
    title: "债券定价",
    lesson: "bond-pricing",
    description: "利率变化时，同一组票息和本金值多少钱？",
    formula: "理论价格 = 各期「收款 ÷ (1 + 年折现率)ᵗ」之和",
    notes:
      "t 为距估值日的年数。按完整计息年估值，年末收息，到期还本。假设按约兑付，所有期限同一折现率，忽略税费。",
  },
  loan: {
    label: "贷款还款",
    title: "贷款还款对比",
    lesson: "credit",
    description: "同样的本金和期限，等额本息与等额本金有什么区别？",
    formula: "等额本息月供 = 本金 × i ÷ [1 − (1 + i)⁻ᴺ]",
    notes:
      "i 为名义年利率除以 12，N 为还款月数。等额本金月供 = 本金 ÷ N + 月初剩余本金 × i。零利率时两者都按本金均摊。按月末还款，利率不变，不含费用或提前还款。",
  },
  inflation: {
    label: "购买力",
    title: "通胀与购买力",
    lesson: "purchasing-power",
    description: "固定金额留到未来，相当于今天的多少钱？",
    formula: "按今天价格折算的购买力 = 固定金额 ÷ (1 + 年通胀率)ⁿ",
    notes:
      "n 为经过的年数。假定持有现金、不生息且同一消费篮子的价格每年按固定比例变动。负数表示物价下降。",
  },
};
export type LabId = keyof typeof tools;
export type Params = { amount: number; years: number; rate: number; coupon: number };
export function defaults(id: LabId): Params {
  return {
    amount: id === "loan" ? 300000 : 10000,
    years: id === "bond" ? 3 : id === "loan" ? 20 : 10,
    rate: id === "loan" ? 4 : 3,
    coupon: 1.62,
  };
}
export function loanSchedule(principal: number, years: number, rate: number) {
  const n = years * 12;
  const i = rate / 12;
  const payment = i === 0 ? principal / n : (principal * i) / -Math.expm1(-n * Math.log1p(i));
  let balance = principal;
  return Array.from({ length: n }, (_, m) => {
    const interest = balance * i;
    const repayment = m === n - 1 ? balance : payment - interest;
    balance -= repayment;
    const fixedInterest = ((principal * (n - m)) / n) * i;
    return {
      month: m + 1,
      payment: repayment + interest,
      interest,
      fixed: principal / n + fixedInterest,
      fixedInterest,
    };
  });
}

type Result = {
  label: string;
  value: number;
  comparison: string;
  unit: string;
  legend: string[];
  points: number[][];
  focus: number;
  columns: string[];
  rows: number[][];
  detail: string;
};
export const money = (value: number) =>
  value.toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function calculate(id: LabId, { amount, years, rate, coupon }: Params): Result {
  const r = rate / 100;
  const base = Array.from({ length: years + 1 }, (_, i) => i);
  if (id === "loan") {
    const schedule = loanSchedule(amount, years, r);
    const interest = schedule.reduce((sum, row) => sum + row.interest, 0);
    const alternative = schedule.reduce((sum, row) => sum + row.fixedInterest, 0);
    return {
      label: "等额本息每月还款",
      value: schedule[0].payment,
      comparison: `等额本金首月 ${money(schedule[0].fixed)} 元，末月 ${money(schedule.at(-1)?.fixed ?? 0)} 元。`,
      unit: "月",
      legend: ["等额本息月供", "等额本金月供"],
      points: schedule.map((p) => [p.payment, p.fixed]),
      focus: 0,
      columns: ["月", "等额本息", "等额本息利息", "等额本金", "等额本金利息"],
      rows: schedule.map((p) => [p.month, p.payment, p.interest, p.fixed, p.fixedInterest]),
      detail: `共 ${schedule.length} 期，等额本息总利息 ${money(interest)} 元，等额本金总利息 ${money(alternative)} 元。`,
    };
  }
  if (id === "bond") {
    const rows = base.slice(1).map((t) => {
      const interest = (amount * coupon) / 100,
        principal = t === years ? amount : 0;
      return [t, interest, principal, (interest + principal) / (1 + r) ** t];
    });
    const value = rows.reduce((sum, p) => sum + p[3], 0);
    const points = Array.from({ length: 121 }, (_, k) => [
      rows.reduce((sum, [t, c, p]) => sum + (c + p) / (1 + k / 1000) ** t, 0),
      amount,
    ]);
    return {
      label: "起息日理论价格",
      value,
      comparison:
        Math.abs(value - amount) < 0.005
          ? "理论价格与面值相同（精确到分）。"
          : `与面值相比${value >= amount ? "高" : "低"} ${money(Math.abs(value - amount))} 元。`,
      unit: "%",
      legend: ["理论价格", "面值"],
      points,
      focus: rate * 10,
      columns: ["年末", "票息", "归还本金", "收款现值"],
      rows,
      detail: `每年付息 ${money((amount * coupon) / 100)} 元。将 ${years} 笔收款按 ${rate}% 逐笔折现再相加。`,
    };
  }
  const growth = id === "compound";
  const inflation = id === "inflation";
  const points = base.map((i) =>
    growth ? [amount * (1 + r) ** i, amount * (1 + i * r)] : [amount / (1 + r) ** i, amount],
  );
  const [value, reference] = points[years];
  const label = growth ? "复利本息合计" : inflation ? "折合今天的购买力" : "今天的现值";
  const legend = growth
    ? ["复利", "单利"]
    : inflation
      ? ["购买力", "名义金额"]
      : ["折现现值", "到期收款"];
  return {
    label,
    value,
    comparison: growth
      ? `单利合计 ${money(reference)} 元，复利多 ${money(value - reference)} 元。`
      : `与 ${money(amount)} 元相比，${value > amount ? "增加" : "减少"} ${money(Math.abs(value - amount))} 元。`,
    unit: "年",
    legend,
    points,
    focus: years,
    columns: [id === "discount" ? "距收款年数" : "年数", ...legend],
    rows: points.map((p, i) => [i, ...p]),
    detail: `${money(amount)} ${growth ? "×" : "÷"} (1 ${rate < 0 ? "−" : "+"} ${Math.abs(rate)}%)^${years} ≈ ${money(value)} 元。`,
  };
}
