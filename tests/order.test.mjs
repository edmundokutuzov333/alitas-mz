import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCart, changeCart, summarizeCart } from "../src/lib/catalog.js";
import { prepareOrder } from "../src/lib/order-contract.js";
import { handleOrderRequest } from "../src/lib/order-http.js";

const input = { items: [{ id: "mexican-combo", qty: 2 }], storeId: "alitas-jardim", mode: "delivery", name: "Ana", bairro: "Jardim", address: "Rua 1", notes: "" };
const request = (body, extra = {}) => new Request("https://alitas.example/api/order/prepare", { method: "POST", headers: { "content-type": "application/json", ...extra }, body });
test("canonical prices and relative quantities", () => {
  const cart = normalizeCart([{ id: "mexican-combo", qty: 2, price: 1 }, { id: "tacos", qty: 2 }, { id: "unknown", qty: 1 }]);
  assert.deepEqual(summarizeCart(cart), { count: 4, subtotal: 1980, pending: 2 });
  assert.deepEqual(changeCart(cart, "mexican-combo", 1).map(x => x.id), ["mexican-combo", "tacos"]);
  assert.equal(changeCart(cart, "tacos", 100)[1].qty, 20);
});
test("server quote refuses invalid orders", () => {
  for (const patch of [{ items: [] }, { items: [{ id: "fake", qty: 1 }] }, { items: [{ id: "tacos", qty: 21 }] }, { storeId: "fake" }, { address: "" }, { mode: "fake" }]) {
    assert.throws(() => prepareOrder({ ...input, ...patch }));
  }
});
test("server quote validates store, price and pickup", () => {
  const quote = prepareOrder({ ...input, mode: "pickup" }, new Date("2026-11-30T10:00:00Z"));
  assert.equal(quote.subtotal, 1980);
  assert.equal(quote.storeStatus, "open");
  assert.ok(quote.url.startsWith("https://wa.me/258845191537?text="));
  assert.ok(!quote.message.includes("Morada:"));
});
test("HTTP route method, type, origin, malformed data and size limits", async () => {
  assert.equal((await handleOrderRequest(new Request("https://alitas.example/api/order/prepare"))).status, 405);
  assert.equal((await handleOrderRequest(request("{}", { "content-type": "text/plain" }))).status, 415);
  assert.equal((await handleOrderRequest(request("{}", { origin: "https://other.example" }))).status, 403);
  assert.equal((await handleOrderRequest(request("{"))).status, 400);
  assert.equal((await handleOrderRequest(request("{}"))).status, 422);
  assert.equal((await handleOrderRequest(request("x".repeat(17000)))).status, 413);
});
test("valid HTTP quote is not cached", async () => {
  const response = await handleOrderRequest(request(JSON.stringify(input)));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal((await response.json()).subtotal, 1980);
});
