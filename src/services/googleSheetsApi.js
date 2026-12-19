import { productConfig } from "../config/productConfig.js";

export async function submitOrder(order) {
  const endpoint = productConfig.googleSheetsEndpoint.trim();
  if (!endpoint) {
    throw new Error("endpoint_missing");
  }

  let response;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(order),
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) {
      throw new Error("request_timeout");
    }
    throw new Error("We could not reach the order service. Check your connection and try again.");
  } finally {
    window.clearTimeout(timeout);
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      "invalid_response",
    );
  }

  if (!response.ok || result?.success !== true) {
    throw new Error(
      typeof result?.error === "string"
        ? result.error
        : "order_failed",
    );
  }

  return result;
}
