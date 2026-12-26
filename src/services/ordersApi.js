export async function submitOrder(order) {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("endpoint_missing");
  }

  let response;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    response = await fetch(`${url}/rest/v1/rpc/create_order`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p: order }),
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
