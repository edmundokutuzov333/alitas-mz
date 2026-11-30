import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import * as sfx from "@/lib/sfx";
import { formatMT } from "@/lib/format";

const CartContext = createContext(null);
const KEY = "alitas_cart_v1";

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((i) => i?.id && i.qty > 0) : [];
  } catch {
    return [];
  }
};

const visibleCartTarget = () =>
  [...document.querySelectorAll("[data-cart-target]")]
    .map((n) => n.getBoundingClientRect())
    .find((r) => r.width > 0 && r.top >= 0 && r.bottom <= window.innerHeight);

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [flights, setFlights] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage blocked */
    }
  }, [items]);

  const add = useCallback((p) => {
    setItems((prev) =>
      prev.some((i) => i.id === p.id)
        ? prev.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { id: p.id, name: p.name, price: p.price ?? null, img: p.img, qty: 1 }],
    );
    sfx.sizzle();
    toast(`${p.name} no pedido`, {
      description: p.price ? formatMT(p.price) : "Preço a confirmar pela loja",
      action: { label: "Ver pedido", onClick: () => setOpen(true) },
      duration: 2200,
    });
  }, []);

  const fly = useCallback(
    (el, p) => {
      add(p);
      const target = visibleCartTarget();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!el || !target || reduce) {
        setBump((b) => b + 1);
        return;
      }
      const r = el.getBoundingClientRect();
      setFlights((f) => [
        ...f,
        {
          key: `${p.id}-${performance.now()}`,
          img: p.img,
          from: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
          to: { x: target.left + target.width / 2, y: target.top + target.height / 2 },
        },
      ]);
    },
    [add],
  );

  const land = useCallback((key) => {
    setFlights((f) => f.filter((x) => x.key !== key));
    setBump((b) => b + 1);
    sfx.spark();
  }, []);

  const setQty = useCallback(
    (id, qty) => setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i)))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const subtotal = items.reduce((s, i) => s + (i.price != null ? i.price * i.qty : 0), 0);
    const pending = items.filter((i) => i.price == null).length;
    return { items, open, setOpen, bump, flights, fly, land, setQty, clear, count, subtotal, pending };
  }, [items, open, bump, flights, fly, land, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
