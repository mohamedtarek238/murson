import test from "node:test";
import assert from "node:assert/strict";
import { getPricing } from "./pricing.js";

test("bundle totals apply the configured discounts consistently", () => {
  for (const quantity of [1, 2, 3, 4, 5]) {
    const result = getPricing(quantity);
    assert.equal(result.originalTotal, 100 * quantity);
    assert.equal(result.finalTotal, result.originalTotal - result.discountAmount);
    assert.equal(result.unitAfterDiscount, result.finalTotal / quantity);
  }
});

test("pricing rejects quantities without a configured offer", () => {
  assert.throws(() => getPricing(0), RangeError);
  assert.throws(() => getPricing(6), RangeError);
});
