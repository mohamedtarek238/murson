import test from "node:test";
import assert from "node:assert/strict";
import { isValidEgyptianMobile, validateOrder } from "./validation.js";

test("Egyptian mobile validation accepts supported local and country-code formats", () => {
  assert.equal(isValidEgyptianMobile("01012345678"), true);
  assert.equal(isValidEgyptianMobile("+201012345678"), true);
  assert.equal(isValidEgyptianMobile("00201123456789"), true);
  assert.equal(isValidEgyptianMobile("٠١٠١٢٣٤٥٦٧٨"), true);
  assert.equal(isValidEgyptianMobile("+٢٠١٠١٢٣٤٥٦٧٨"), true);
  assert.equal(isValidEgyptianMobile("01912345678"), false);
  assert.equal(isValidEgyptianMobile("0101234567"), false);
});

test("order validation requires delivery details and checks optional phone numbers", () => {
  const values = {
    fullName: "Sample Customer",
    phone: "01012345678",
    alternativePhone: "",
    governorate: "Cairo",
    city: "Nasr City",
    address: "12 Example Street, building 3",
    notes: "",
  };
  assert.deepEqual(validateOrder(values), {});
  assert.equal(validateOrder({ ...values, address: "" }).address, "Enter a complete delivery address.");
  assert.equal(
    validateOrder({ ...values, alternativePhone: "123" }).alternativePhone,
    "Enter a valid Egyptian mobile number.",
  );
});
