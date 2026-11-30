import { describe, expect, it } from "vitest";
import { storeStatus, maputoNow } from "@/lib/hours";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import { STORES } from "@/data/brand";

const jardim = STORES.find((s: { id: string }) => s.id === "alitas-jardim")!;
const matola = STORES.find((s: { id: string }) => s.id === "alitas-matola")!;
const alitas1 = STORES.find((s: { id: string }) => s.id === "alitas-1")!;

describe("store hours (Maputo time)", () => {
  it("converts UTC to Maputo (UTC+2)", () => {
    expect(maputoNow(new Date("2026-11-30T08:30:00Z"))).toEqual({ day: 1, mins: 630 });
  });
  it("Jardim is open every day 10h–22h", () => {
    expect(storeStatus(jardim, { day: 3, mins: 10 * 60 }).state).toBe("open");
    expect(storeStatus(jardim, { day: 3, mins: 22 * 60 }).state).toBe("closed");
    expect(storeStatus(jardim, { day: 3, mins: 9 * 60 + 59 }).state).toBe("closed");
  });
  it("Matola closes at 21h Mon–Wed and 22h Thu–Sun", () => {
    expect(storeStatus(matola, { day: 1, mins: 21 * 60 + 30 }).state).toBe("closed");
    expect(storeStatus(matola, { day: 4, mins: 21 * 60 + 30 }).state).toBe("open");
  });
  it("stores without confirmed hours show unknown", () => {
    expect(storeStatus(alitas1, { day: 1, mins: 700 }).state).toBe("unknown");
  });
});

describe("WhatsApp order", () => {
  const items = [
    { id: "mexican-combo", name: "Mexican Combo", price: 990, qty: 2 },
    { id: "tacos", name: "Tacos", price: null, qty: 1 },
  ];
  it("sums only confirmed prices and flags the rest", () => {
    const msg = buildOrderMessage({ items, store: jardim, mode: "delivery", name: "Ana", bairro: "Sommerschield", address: "Rua 1", notes: "" });
    expect(msg).toContain("Subtotal: 1980 MT + 1 item(s) a confirmar");
    expect(msg).toContain("Tacos — preço a confirmar");
    expect(msg).toContain("Bairro: Sommerschield");
  });
  it("pickup orders leave the address out", () => {
    const msg = buildOrderMessage({ items, store: jardim, mode: "pickup", name: "Ana", bairro: "X", address: "Rua 1", notes: "" });
    expect(msg).toContain("Levantamento");
    expect(msg).not.toContain("Morada");
  });
  it("links to the store's WhatsApp number", () => {
    expect(waLink("+258 84 519 1537", "oi")).toBe("https://wa.me/258845191537?text=oi");
  });
});
