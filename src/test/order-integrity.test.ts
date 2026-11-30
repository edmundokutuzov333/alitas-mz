import { describe, expect, it } from "vitest";
import { changeCart, normalizeCart, summarizeCart } from "@/lib/catalog";
import { prepareOrder } from "@/lib/order-contract";
import { handleOrderRequest } from "@/lib/order-http";

const valid = { items: [{ id: "mexican-combo", qty: 2 }], storeId: "alitas-jardim", mode: "delivery", name: "Ana", bairro: "Jardim", address: "Rua 1", notes: "" };
describe("canonical cart", () => {
  it("ignores forged prices and product details", () => {
    expect(normalizeCart([{ id: "mexican-combo", qty: 2, price: 1, name: "Fake" }])).toMatchObject([{ price: 990, name: "Mexican Combo", qty: 2 }]);
  });
  it("drops invalid rows and merges bounded quantities", () => {
    expect(normalizeCart([{ id: "invalid", qty: 1 }, { id: "tacos", qty: 0.5 }, { id: "tacos", qty: 15 }, { id: "tacos", qty: 10 }])).toMatchObject([{ id: "tacos", qty: 20 }]);
  });
  it("keeps the order of existing cart rows", () => {
    const cart = normalizeCart([{ id: "tacos", qty: 1 }, { id: "mexican-combo", qty: 1 }]);
    expect(changeCart(cart, "tacos", 1).map((row) => row.id)).toEqual(["tacos", "mexican-combo"]);
  });
  it("counts unknown-price units and applies relative updates", () => {
    const cart = changeCart(changeCart([], "tacos", 1), "tacos", 1);
    expect(summarizeCart(cart)).toEqual({ count: 2, subtotal: 0, pending: 2 });
    expect(changeCart(cart, "tacos", -2)).toEqual([]);
  });
});
describe("server order contract", () => {
  it("quotes from server catalog and selects the correct store", () => {
    const quote = prepareOrder({ ...valid, items: [{ id: "mexican-combo", qty: 2, price: 1 }] }, new Date("2026-11-30T09:00:00Z"));
    expect(quote.subtotal).toBe(1980);
    expect(quote.url).toMatch(/^https:\/\/wa.me\/258845191537\?text=/);
    expect(quote.storeStatus).toBe("open");
  });
  it("rejects invalid quantities, stores, duplicate ids and unknown products", () => {
    for (const patch of [{ storeId: "nope" }, { items: [{ id: "tacos", qty: 0 }] }, { items: [{ id: "tacos", qty: 21 }] }, { items: [{ id: "fake", qty: 1 }] }, { items: [{ id: "tacos", qty: 1 }, { id: "tacos", qty: 1 }] }]) {
      expect(() => prepareOrder({ ...valid, ...patch })).toThrow();
    }
  });
  it("requires delivery address but omits it on pickup", () => {
    expect(() => prepareOrder({ ...valid, address: " " })).toThrow();
    expect(prepareOrder({ ...valid, mode: "pickup", address: "" }).message).not.toContain("Morada:");
  });
  it("flags closed stores without claiming a confirmed order", () => {
    expect(prepareOrder(valid, new Date("2026-11-30T22:00:00Z")).storeStatus).toBe("closed");
  });
});
describe("HTTP checkout", () => {
  const request = (body: string, headers = {}) => new Request("https://alitas.example/api/order/prepare", { method: "POST", headers: { "content-type": "application/json", ...headers }, body });
  it("returns a non-cacheable quote", async () => {
    const result = await handleOrderRequest(request(JSON.stringify(valid)));
    expect(result.status).toBe(200);
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect((await result.json()).subtotal).toBe(1980);
  });
  it("rejects malformed JSON, cross-origin, oversized and invalid requests", async () => {
    expect((await handleOrderRequest(request("{"))).status).toBe(400);
    expect((await handleOrderRequest(request("{}", { origin: "https://other.example" }))).status).toBe(403);
    expect((await handleOrderRequest(request("x".repeat(17000)))).status).toBe(413);
    expect((await handleOrderRequest(request("{}"))).status).toBe(422);
  });
});
