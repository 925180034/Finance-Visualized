import assert from "node:assert/strict";
import test from "node:test";
import { initialValues, inputsFor, type ModelId, models, runModel, scenes } from "./models.ts";

test("股票价格减半、股数翻倍，按万股计算的总市值相同", () => {
  const p = initialValues("market-cap");
  const stock = runModel("market-cap", p);
  assert.equal(stock.value, 10000);
  assert.equal(stock.valueUnit, "万元");
  assert.equal(stock.points[stock.focus][1], 15000);
  assert.equal(runModel("market-cap", { ...p, shares: 1000, price: 10 }).value, stock.value);
  assert.equal(runModel("market-cap", { ...p, price: 22 }).value, 11000);
});
test("ETF 以净值为基数，折溢价方向正确，平价没有浮点误差", () => {
  for (const [price, nav, expected] of [
    [2.04, 2, 2],
    [1.96, 2, -2],
    [1.99, 1.99, 0],
    [1.65, 1.5, 10],
  ]) {
    const m = runModel("etf", { ...initialValues("etf"), price, nav });
    assert.equal(m.value, expected);
    assert.deepEqual(m.points[m.focus], [expected, 0]);
  }
});
test("组合权重合计 100%，分别复算单边、共同和相反方向的冲击", () => {
  for (const [weight, second, final] of [
    [0, 0, 10000],
    [100, 0, 8000],
    [50, 0, 9000],
    [50, 20, 10000],
    [40, -20, 8000],
    [50, -20, 8000],
  ]) {
    const m = runModel("diversification", { ...initialValues("diversification"), weight, second });
    assert.equal(m.value, final);
    assert.equal(m.rows[0][1] + m.rows[1][1], 100);
    assert.equal(m.rows[0][3] + m.rows[1][3], final);
    assert.equal(m.points[weight][0], final);
  }
});
test("各模型的预设、上下限与图表坐标一致，清空或越界会拦截试算", () => {
  for (const id of Object.keys(models) as ModelId[]) {
    const { fields } = inputsFor(id, {});
    for (const field of fields) {
      for (const invalid of [
        "",
        " ",
        "NaN",
        String(field.min - field.step),
        String(field.max + field.step),
        String(field.min + field.step / 2),
      ])
        assert.ok(inputsFor(id, { [field.key]: invalid }).invalid.has(field.key));
    }
    const extremes = ["min", "max"].map((key) =>
      Object.fromEntries(fields.map((f) => [f.key, f[key as "min" | "max"]])),
    );
    for (const testCase of [{}, ...extremes, ...scenes[id].map(([, input]) => input)]) {
      const raw = Object.fromEntries(Object.entries(testCase).map(([k, v]) => [k, String(v)]));
      const { invalid, params } = inputsFor(id, raw);
      assert.equal(invalid.size, 0, id);
      const m = runModel(id, params);
      assert.ok(m.points.flat().every(Number.isFinite) && m.rows.flat().every(Number.isFinite));
      assert.ok(m.focus >= 0 && m.focus <= m.points.length - 1);
      if (m.control)
        assert.ok(Math.abs(params[m.control] - (m.axisStart + m.focus * m.axisStep)) < 1e-8);
      if (Number.isInteger(m.focus)) assert.ok(Math.abs(m.points[m.focus][0] - m.value) < 1e-6);
    }
  }
});
