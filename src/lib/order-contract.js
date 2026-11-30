import { STORES } from "../data/brand.js";
import { normalizeCart, summarizeCart, MAX_QUANTITY, MAX_CART_ITEMS } from "./catalog.js";
import { buildOrderMessage, waLink } from "./whatsapp.js";
import { maputoNow, storeStatus } from "./hours.js";

export class OrderInputError extends Error {}
const fail = (message) => { throw new OrderInputError(message); };
const clean = (value, label, max, required = false) => {
  if (value === undefined && !required) return "";
  if (typeof value !== "string") fail(label + " inválido.");
  const result = value.trim().replace(/[\r\n\t]+/g, " ");
  if (result.length > max || (required && !result)) fail(label + " inválido.");
  return result;
};

// The quote is deliberately not an order receipt: the store confirms the
// final cost, delivery availability and acceptance on WhatsApp.
export function prepareOrder(input, date = new Date()) {
  if (!input || typeof input !== "object" || Array.isArray(input)) fail("Pedido inválido.");
  const { items, storeId, mode } = input;
  if (mode !== "delivery" && mode !== "pickup") fail("Escolhe entrega ou levantamento.");
  const store = STORES.find((s) => s.id === storeId);
  if (!store) fail("Escolhe uma loja válida.");
  if (!Array.isArray(items) || !items.length || items.length > MAX_CART_ITEMS) fail("Carrinho inválido.");
  const ids = new Set();
  let count = 0;
  for (const item of items) {
    if (!item || typeof item.id !== "string" || ids.has(item.id) ||
        !Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > MAX_QUANTITY) fail("Quantidade ou produto inválido.");
    ids.add(item.id);
    count += item.qty;
  }
  if (count > MAX_CART_ITEMS) fail("O pedido ultrapassa o limite de produtos.");
  const canonical = normalizeCart(items);
  if (canonical.length !== items.length) fail("Um produto já não está disponível. Actualiza o carrinho.");
  const name = clean(input.name, "Nome", 100, true);
  const bairro = mode === "delivery" ? clean(input.bairro, "Bairro", 100, true) : "";
  const address = mode === "delivery" ? clean(input.address, "Morada", 250, true) : "";
  const notes = clean(input.notes, "Observações", 300);
  const status = storeStatus(store, maputoNow(date));
  const totals = summarizeCart(canonical);
  const message = buildOrderMessage({ items: canonical, store, mode, name, bairro, address, notes });
  return { ...totals, message, url: waLink(store.whatsapp, message), storeStatus: status.state, storeLabel: status.label };
}
