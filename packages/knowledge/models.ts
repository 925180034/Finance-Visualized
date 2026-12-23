import { calculate, defaults, type LabId, money, type Params, tools } from "./lab.ts";

export const models = {
  ...tools,
  "market-cap": {
    lesson: "market-cap",
    label: "股票市值",
    title: "股价与总市值",
    description: "甲的股价高于乙，市值也一定更高吗？",
    formula: "股票总市值（万元）= 每股市价（元）× 发行在外股数（万股）",
    notes: "两家公司均只发行一种普通股，比较同一时点的市值。乙的股价为 5 元，发行在外 3,000 万股。",
  },
  etf: {
    lesson: "etf",
    label: "ETF 折溢价",
    title: "ETF 的两种价格",
    description: "把成交价拖到每份净值两侧，看折价和溢价如何转换。",
    formula: "折溢价率 =（成交价 − 每份净值）÷ 每份净值 × 100%",
    notes:
      "假设成交价和净值来自同一可比时点，不计交易费用。正数表示溢价，负数表示折价。盘中估算值与收盘净值的时点可能不同。",
  },
  diversification: {
    lesson: "diversification",
    label: "风险分散",
    title: "两只股票的组合",
    description: "当两只股票一起下跌，调整持仓比例还能减少损失吗？",
    formula: "组合涨跌幅 = 甲的期初权重 × 甲的涨跌幅 + 乙的期初权重 × 乙的涨跌幅",
    notes:
      "两只股票的期初权重合计 100%，只比较同一期间的价格变化，不计分红、交易与费用。示例不预测未来收益。",
  },
};
export type ModelId = keyof typeof models;
export type Inputs = Params & {
  price: number;
  shares: number;
  nav: number;
  weight: number;
  first: number;
  second: number;
};
export type Field = {
  key: keyof Inputs;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
};
function field(
  key: keyof Inputs,
  label: string,
  unit: string,
  min: number,
  max: number,
  step = 1,
): Field {
  return { key, label, unit, min, max, step };
}

export function initialValues(id: ModelId): Inputs {
  return {
    ...defaults(isCalculator(id) ? id : "compound"),
    price: id === "etf" ? 2.04 : 20,
    shares: 500,
    nav: 2,
    weight: 50,
    first: -20,
    second: 0,
  };
}
function isCalculator(id: ModelId): id is LabId {
  return Object.hasOwn(tools, id);
}

export function fieldsFor(id: ModelId): Field[] {
  if (id === "market-cap")
    return [
      field("price", "甲的每股市价", "元", 0.5, 50, 0.5),
      field("shares", "甲发行在外股数", "万股", 100, 3000, 10),
    ];
  if (id === "etf")
    return [field("price", "成交价", "元", 1, 3, 0.01), field("nav", "每份净值", "元", 1, 3, 0.01)];
  const amount = field(
    "amount",
    id === "discount"
      ? "未来收款"
      : id === "bond"
        ? "债券面值"
        : id === "inflation"
          ? "现金金额"
          : id === "diversification"
            ? "期初总额"
            : "本金",
    "元",
    1,
    10000000,
  );
  if (id === "diversification")
    return [
      amount,
      field("weight", "甲的期初权重", "%", 0, 100),
      field("first", "甲的涨跌幅", "%", -50, 50),
      field("second", "乙的涨跌幅", "%", -50, 50),
    ];
  const rate = field(
    "rate",
    id === "bond" || id === "discount" ? "年折现率" : id === "inflation" ? "年通胀率" : "年利率",
    "%",
    id === "inflation" ? -5 : 0,
    id === "bond" ? 12 : 25,
    0.01,
  );
  const years = field("years", id === "discount" ? "距收款时间" : "期限", "年", 1, 40);
  return id === "bond"
    ? [amount, field("coupon", "票面年利率", "%", 0, 25, 0.01), rate, years]
    : [amount, rate, years];
}

export const scenes: Record<ModelId, [string, Partial<Inputs>][]> = {
  compound: [
    ["本金存 2 年", { years: 2 }],
    ["复利 30 年", { years: 30 }],
  ],
  discount: [
    ["一年后收 103 元", { amount: 103, years: 1 }],
    ["等待 20 年", { years: 20 }],
  ],
  bond: [
    ["按面值定价", { rate: 1.62 }],
    ["折现率 5%", { rate: 5 }],
  ],
  loan: [
    ["无息贷款", { rate: 0 }],
    ["延长至 30 年", { years: 30 }],
  ],
  inflation: [
    ["物价不变", { rate: 0 }],
    ["物价年降 2%", { rate: -2 }],
  ],
  "market-cap": [
    ["股价减半，股数翻倍", { price: 10, shares: 1000 }],
    ["股价涨到 22 元", { price: 22 }],
  ],
  etf: [
    ["折价 2%", { price: 1.96 }],
    ["平价", { price: 2 }],
    ["溢价 2%", { price: 2.04 }],
  ],
  diversification: [
    ["只持有甲", { weight: 100 }],
    ["两只都跌 20%", { second: -20 }],
    ["一涨一跌", { second: 20 }],
  ],
};

export function inputsFor(id: ModelId, values: Partial<Record<keyof Inputs, string>>) {
  const params = initialValues(id);
  const fields = fieldsFor(id);
  const invalid = new Set<keyof Inputs>();
  for (const { key, min, max, step } of fields) {
    const raw = values[key];
    const n = Number(raw ?? params[key]);
    if (
      raw?.trim() === "" ||
      !Number.isFinite(n) ||
      n < min ||
      n > max ||
      Math.abs(n / step - Math.round(n / step)) > 1e-6
    )
      invalid.add(key);
    else params[key] = n;
  }
  return { params, fields, invalid };
}

type Model = ReturnType<typeof calculate> & {
  axis: string;
  axisStart: number;
  axisStep: number;
  control?: keyof Inputs;
  valueUnit: string;
  caption: string;
};
const moneyAxis = { valueUnit: "元", caption: "除期数外，金额单位为元" };
export function runModel(id: ModelId, p: Inputs): Model {
  if (isCalculator(id)) {
    const out = calculate(id, p);
    return {
      ...out,
      ...moneyAxis,
      axis:
        id === "bond"
          ? "年折现率"
          : id === "loan"
            ? "还款月份"
            : id === "discount"
              ? "距收款时间"
              : "经过年数",
      axisStart: id === "loan" ? 1 : 0,
      axisStep: id === "bond" ? 0.1 : 1,
      control: id === "bond" ? "rate" : undefined,
    };
  }
  const { price, shares, nav, amount, first, second, weight } = p;
  if (id === "market-cap") {
    const value = price * shares;
    return {
      label: "甲的总市值",
      value,
      valueUnit: "万元",
      comparison:
        value === 15000
          ? "甲、乙两家公司的总市值相同。"
          : `甲的市值比乙${value > 15000 ? "高" : "低"} ${money(Math.abs(value - 15000))} 万元。`,
      axis: "甲的股价",
      axisStart: 0.5,
      axisStep: 0.5,
      control: "price",
      unit: "元",
      focus: price * 2 - 1,
      points: Array.from({ length: 100 }, (_, i) => [((i + 1) * shares) / 2, 15000]),
      legend: ["甲的市值", "乙的市值"],
      columns: ["公司", "股价（元）", "股数（万股）", "市值（万元）"],
      rows: [
        [1, price, shares, value],
        [2, 5, 3000, 15000],
      ],
      caption: "两家公司在同一时点的总市值",
      detail: `甲的股价 ${price} 元 × ${shares} 万股 = ${money(value)} 万元。乙的市值固定为 15,000 万元。`,
    };
  }
  if (id === "etf") {
    const premium = (x: number) =>
      ((Math.round(x * 100) - Math.round(nav * 100)) / Math.round(nav * 100)) * 100;
    const value = premium(price);
    return {
      label: `折溢价率 · ${value === 0 ? "平价" : value > 0 ? "溢价" : "折价"}`,
      value,
      valueUnit: "%",
      comparison:
        value === 0
          ? "成交价与每份净值相同。"
          : `每份成交价比净值${value > 0 ? "高" : "低"} ${money(Math.abs(price - nav))} 元。`,
      axis: "成交价",
      unit: "元",
      axisStart: 1,
      axisStep: 0.01,
      control: "price",
      focus: Math.round((price - 1) * 100),
      points: Array.from({ length: 201 }, (_, i) => [premium(1 + i / 100), 0]),
      legend: ["折溢价率", "平价线"],
      columns: ["情景", "成交价（元）", "每份净值（元）", "折溢价率（%）"],
      rows: [
        [1, price, nav, value],
        [2, nav, nav, 0],
      ],
      caption: "当前成交价与平价情景的比较",
      detail: `（${money(price)} − ${money(nav)}）÷ ${money(nav)} × 100% ≈ ${money(value)}%。`,
    };
  }
  const change = (w: number) => (w * first + (100 - w) * second) / 100;
  const result = (w: number) => amount * (1 + change(w) / 100);
  return {
    label: "组合期末价值",
    value: result(weight),
    ...moneyAxis,
    comparison: `组合涨跌幅 ${money(change(weight))}%，期末比期初${change(weight) === 0 ? "没有变化" : `${change(weight) > 0 ? "增加" : "减少"} ${money(Math.abs(result(weight) - amount))} 元`}。`,
    axis: "甲的期初权重",
    unit: "%",
    axisStart: 0,
    axisStep: 1,
    control: "weight",
    focus: weight,
    points: Array.from({ length: 101 }, (_, i) => [result(i), amount]),
    legend: ["期末价值", "期初总额"],
    columns: ["股票", "权重（%）", "涨跌幅（%）", "期末价值（元）"],
    rows: [
      [1, weight, first, ((amount * weight) / 100) * (1 + first / 100)],
      [2, 100 - weight, second, ((amount * (100 - weight)) / 100) * (1 + second / 100)],
    ],
    caption: "期初权重和期末持仓价值",
    detail: `甲贡献 ${money((weight * first) / 100)} 个百分点，乙贡献 ${money(((100 - weight) * second) / 100)} 个百分点。${first === second ? "两只股票涨跌相同，调换权重也不改变组合涨跌幅。" : ""}`,
  };
}
