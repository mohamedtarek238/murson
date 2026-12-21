import test from "node:test";
import assert from "node:assert/strict";
import { formatPrice, getPricing } from "./pricing.js";

test("bundle totals, per-piece prices, and discounts match the price table", () => {
  const expected = [
    { quantity: 1, total: 399, unit: 399, savings: 0, discountPercent: 0 },
    { quantity: 2, total: 749, unit: 374.5, savings: 49, discountPercent: 6.14 },
    { quantity: 3, total: 1099, unit: 366, savings: 98, discountPercent: 8.19 },
    { quantity: 4, total: 1399, unit: 349.75, savings: 197, discountPercent: 12.34 },
    { quantity: 5, total: 1599, unit: 319.8, savings: 396, discountPercent: 19.85 },
  ];

  for (const item of expected) {
    const result = getPricing(item.quantity);
    assert.equal(result.originalTotal, 399 * item.quantity);
    assert.equal(result.finalTotal, item.total);
    assert.equal(result.unitAfterDiscount, item.unit);
    assert.equal(result.discountAmount, item.savings);
    assert.equal(result.discountPercent, item.discountPercent);
  }
});

test("pricing rejects quantities without a configured offer", () => {
  assert.throws(() => getPricing(0), RangeError);
  assert.throws(() => getPricing(6), RangeError);
});

test("price formatting shows EGP and preserves fractional per-piece prices", () => {
  const formatted = formatPrice(374.5, "en", 2);
  assert.match(formatted, /EGP/);
  assert.match(formatted, /374\.50/);
});
