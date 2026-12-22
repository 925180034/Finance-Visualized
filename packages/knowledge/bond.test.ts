import assert from "node:assert/strict";
import test from "node:test";
import { bond, payments, price } from "./bond.ts";

test("起息日按票面利率折现等于面值，到期只还一次本金", () => {
  assert.deepEqual(
    payments(0).map((p) => p.amount),
    [162, 162, 10162],
  );
  assert.equal(price(0), 10486);
  assert.equal(price(bond.coupon), bond.face);
});

test("三档教学报价与图解一致，在试算区间内价格随利率上升而下降", () => {
  assert.deepEqual(
    [0.01, 0.03, 0.05].map((r) => price(r).toFixed(2)),
    ["10182.34", "9609.65", "9079.54"],
  );
  for (let bp = 1; bp <= 600; bp++) assert.ok(price(bp / 10000) < price((bp - 1) / 10000));
});
