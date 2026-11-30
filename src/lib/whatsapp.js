import { formatMT } from "./format.js";

const digits = (n) => String(n).replace(/\D/g, "");
export const telLink = (n) => `tel:+${digits(n)}`;
export const waLink = (n, text) => `https://wa.me/${digits(n)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** Order summary sent to the store. Items without a price are confirmed by the store. */
export function buildOrderMessage({ items, store, mode, name, bairro, address, notes }) {
  const lines = ["Olá Alitas! Quero fazer um pedido 🔥", ""];
  lines.push(`Loja: ${store.name}`);
  lines.push(`Tipo: ${mode === "delivery" ? "Entrega" : "Levantamento na loja"}`);
  lines.push("");
  let subtotal = 0;
  let pending = 0;
  for (const i of items) {
    if (i.price != null) {
      subtotal += i.price * i.qty;
      lines.push(`• ${i.qty}× ${i.name} — ${formatMT(i.price * i.qty)}`);
    } else {
      pending += i.qty;
      lines.push(`• ${i.qty}× ${i.name} — preço a confirmar`);
    }
  }
  lines.push("");
  lines.push(`Subtotal: ${formatMT(subtotal)}${pending ? ` + ${pending} item(s) a confirmar` : ""}`);
  lines.push("");
  if (name) lines.push(`Nome: ${name}`);
  if (mode === "delivery") {
    if (bairro) lines.push(`Bairro: ${bairro}`);
    if (address) lines.push(`Morada: ${address}`);
  }
  if (notes) lines.push(`Obs: ${notes}`);
  return lines.join("\n").trim();
}
