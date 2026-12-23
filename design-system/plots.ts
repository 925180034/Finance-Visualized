import { escapeText, panel } from "../packages/knowledge/graphic.ts";

type Point = [number, number];
type Series = { name: string; coords: Point[]; scatter?: boolean };
type Axis = { name: string; ticks: number[] };

// 图中的点使用实际数值，两个轴分别将其映射为画布坐标。
export function plot(title: string, alt: string, xAxis: Axis, yAxis: Axis, series: Series[]) {
  const project =
    ({ ticks }: Axis, start: number, end: number) =>
    (v: number) =>
      start + ((v - ticks[0]) * (end - start)) / (ticks[ticks.length - 1] - ticks[0]);
  const x = project(xAxis, 96, 586),
    y = project(yAxis, 233, 77);
  const label = (a: number, b: number, value: string | number, color = "ink") =>
    `<text x="${a}" y="${b}" fill="{{${color}}}" font-size="17">${escapeText(String(value))}</text>`;
  const parts = [label(341, 286, xAxis.name), label(96, 58, yAxis.name)];
  for (const v of yAxis.ticks) {
    parts.push(
      label(63, y(v) + 6, v, "muted"),
      `<path d="M96 ${y(v)}H586" stroke="{{${v === 0 ? "blue" : "rule"}}}"/>`,
    );
  }
  for (const v of xAxis.ticks) parts.push(label(x(v), 255, v, "muted"));
  parts.push('<path d="M96 77V233H586" stroke="{{line}}" fill="none"/>');
  for (const [i, { name, coords, scatter }] of series.entries()) {
    const color = i % 2 ? "accent" : "primary";
    if (!scatter)
      parts.push(
        `<polyline points="${coords.map(([a, b]) => `${x(a)},${y(b)}`).join(" ")}" fill="none" stroke="{{${color}}}" stroke-width="3" ${i % 2 ? 'stroke-dasharray="7 4"' : ""}/>`,
      );
    for (const [a, b] of coords) {
      parts.push(`<circle cx="${x(a)}" cy="${y(b)}" r="6" fill="{{${color}}}"/>`);
      if (scatter) parts.push(label(x(a) + 18, y(b) - 9, name.slice(0, 1), color));
    }
    parts.push(label(733, 110 + i * 42, name, color));
  }
  return panel(title, alt, "", parts.join("\n    "));
}

export const examples = {
  "supply-demand": plot(
    "供需交点 · 假设市场",
    "数量为 5 件、单价为 5 元时，示例需求量与供给量相等。",
    { name: "数量（件）", ticks: [0, 2.5, 5, 7.5, 10] },
    { name: "单价（元）", ticks: [0, 2.5, 5, 7.5, 10] },
    [
      {
        name: "需求 · 价格 = 10 − 数量",
        coords: [
          [0, 10],
          [5, 5],
          [10, 0],
        ],
      },
      {
        name: "供给 · 价格 = 数量",
        coords: [
          [0, 0],
          [5, 5],
          [10, 10],
        ],
      },
    ],
  ),
  "option-payoff": plot(
    "看涨期权买方到期损益 · 每单位",
    "假设行权价 100 元、权利金 5 元，到期损益为正部差额减 5 元，忽略费用和资金时间价值。",
    { name: "到期标的价格（元）", ticks: [80, 90, 100, 105, 120] },
    { name: "损益（元）", ticks: [-5, 0, 5, 10, 15] },
    [
      {
        name: "行权价 100 元",
        coords: [
          [80, -5],
          [100, -5],
          [105, 0],
          [120, 15],
        ],
      },
      { name: "权利金 5 元", coords: [[100, -5]] },
      { name: "盈亏平衡价 105 元", coords: [[105, 0]] },
    ],
  ),
  "risk-return": plot(
    "三个假设组合的波动与收益",
    "同一观察区间，甲乙两组收益率相同，乙的波动率更高。三组数据均为虚构。",
    { name: "年化波动率（%）", ticks: [0, 5, 10, 15, 20] },
    { name: "年化收益率（%）", ticks: [0, 2, 4, 6, 8] },
    [
      { name: "甲 · 5% 波动，4% 收益", coords: [[5, 4]], scatter: true },
      { name: "乙 · 15% 波动，4% 收益", coords: [[15, 4]], scatter: true },
      { name: "丙 · 10% 波动，6% 收益", coords: [[10, 6]], scatter: true },
    ],
  ),
  institutions: panel(
    "借贷关系 · 简化示意",
    "储户将钱存入银行，银行向企业贷款。银行对储户承担存款债务，企业对银行承担还款义务。",
    "{{@person}}{{@bank}}{{@company}}",
    `<use href="#person" x="135" y="147"/><use href="#bank" x="440" y="147"/><use href="#company" x="745" y="147"/>
   <g font-size="21"><text x="135" y="222">储户</text><text x="440" y="222">商业银行</text><text x="745" y="222">企业</text></g>
   <path d="M202 127H371l-10-8m10 8-10 8M510 127H675l-10-8m10 8-10 8" stroke="{{primary}}" fill="none" stroke-width="3"/>
   <path d="M371 167H202l10-8m-10 8 10 8M675 167H510l10-8m-10 8 10 8" stroke="{{accent}}" fill="none" stroke-width="3"/>
   <g font-size="19" fill="{{primary}}"><text x="286" y="105">存入资金</text><text x="592" y="105">发放贷款</text></g>
   <g font-size="19" fill="{{gold}}"><text x="286" y="202">按约兑付</text><text x="592" y="202">还本付息</text></g>`,
  ),
};
