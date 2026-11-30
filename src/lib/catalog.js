import { MENU } from "../data/brand.js";

export const MAX_QUANTITY = 20;
export const MAX_CART_ITEMS = 100;
const products = new Map(MENU.map((p) => [p.id, p]));

// Only product identifiers and quantities are accepted from storage or callers.
// Product names, images and prices always come from the current catalogue.
export function normalizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  const quantities = new Map();
  let count = 0;
  for (const row of raw.slice(0, MAX_CART_ITEMS)) {
    if (!row || typeof row.id !== "string" || !products.has(row.id) ||
        !Number.isSafeInteger(row.qty) || row.qty < 1) continue;
    const existing = quantities.get(row.id) ?? 0;
    const addition = Math.min(row.qty, MAX_QUANTITY - existing, MAX_CART_ITEMS - count);
    if (addition <= 0) continue;
    quantities.set(row.id, existing + addition);
    count += addition;
  }
  return [...quantities].map(([id, qty]) => {
    const { name, price, img } = products.get(id);
    return { id, name, price: price ?? null, img, qty };
  });
}

export function changeCart(items, id, delta) {
  const cart = normalizeCart(items);
  if (!products.has(id) || !Number.isSafeInteger(delta)) return cart;
  const current = cart.find((row) => row.id === id)?.qty ?? 0;
  const total = cart.reduce((sum, row) => sum + row.qty, 0);
  const qty = Math.max(0, Math.min(MAX_QUANTITY, MAX_CART_ITEMS - total + current, current + delta));
  return normalizeCart(current ? cart.map((row) => row.id === id ? { id, qty } : row) : [...cart, { id, qty }]);
}

export function summarizeCart(items) {
  return items.reduce((out, row) => ({
    count: out.count + row.qty,
    subtotal: out.subtotal + (row.price ?? 0) * row.qty,
    pending: out.pending + (row.price == null ? row.qty : 0),
  }), { count: 0, subtotal: 0, pending: 0 });
}
