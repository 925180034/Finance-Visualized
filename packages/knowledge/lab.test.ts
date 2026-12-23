import assert from "node:assert/strict";
import test from "node:test";
import { price } from "./bond.ts";
import { calculate, defaults, type LabId, loanSchedule, tools } from "./lab.ts";

function near(n: number, expected: number) {
  assert.ok(Math.abs(n - expected) < 1e-6, `${n} ≠ ${expected}`);
}
test("年复利与折现互逆，并复算教学图中的终值、普通年金和购买力", () => {
  const input = { amount: 5000, years: 2, rate: 4, coupon: 0 };
  const terminal = calculate("compound", input);
  near(terminal.value, 5408);
  near(calculate("discount", { ...input, amount: terminal.value }).value, 5000);
  near(calculate("compound", { ...input, amount: 10000, rate: 3 }).value, 10609);
  near(
    [0, 1, 2].reduce((sum, n) => sum + 1000 * 1.05 ** n, 0),
    3152.5,
  );
  near(calculate("inflation", { ...input, years: 1, amount: 100, rate: 25 }).value, 80);
  assert.ok(calculate("inflation", { ...input, rate: -2 }).value > input.amount);
});
test("债券实验与首页对同一现金流的估值一致", () => {
  for (const rate of [0, 1, 1.62, 3, 5, 12]) {
    const result = calculate("bond", { ...defaults("bond"), rate });
    near(result.value, price(rate / 100));
    near(
      result.rows.reduce((s, row) => s + row[2], 0),
      10000,
    );
  }
});
test("零息、正利率、长短期贷款均能全额还清本金，等额本金月供逐期不增", () => {
  for (const rate of [0, 0.0001, 0.05, 0.25]) {
    for (const years of [1, 20, 40]) {
      const rows = loanSchedule(300000, years, rate);
      assert.equal(rows.length, years * 12);
      near(
        rows.reduce((s, r) => s + r.payment - r.interest, 0),
        300000,
      );
      near(
        rows.reduce((s, r) => s + r.fixed - r.fixedInterest, 0),
        300000,
      );
      for (const [m, row] of rows.entries()) {
        near(row.payment, rows[0].payment);
        if (m > 0) assert.ok(row.fixed <= rows[m - 1].fixed);
        if (rate === 0) near(row.payment, row.fixed);
      }
      near(rows.at(-1)?.fixedInterest ?? -1, ((300000 / rows.length) * rate) / 12);
    }
  }
});
test("五个工具的零利率与边界情景均有有限且可显示的图表数据", () => {
  for (const id of Object.keys(tools) as LabId[]) {
    for (const rate of [0, 0.01, id === "bond" ? 12 : 25]) {
      const result = calculate(id, { ...defaults(id), amount: 10000000, years: 40, rate });
      assert.ok(result.points.flat().every(Number.isFinite));
      assert.ok(result.rows.flat().every(Number.isFinite));
      assert.ok(result.focus >= 0 && result.focus <= result.points.length - 1);
    }
  }
});
