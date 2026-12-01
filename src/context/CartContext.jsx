import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import * as sfx from "@/lib/sfx";
import { formatMT } from "@/lib/format";
import { changeCart, normalizeCart, summarizeCart, MAX_QUANTITY, MAX_CART_ITEMS } from "@/lib/catalog";

const CartContext = createContext(null);
const CartFlightsContext = createContext(null);
const CartBumpContext = createContext(0);
const CartActionsContext = createContext(null);
const CartActiveContext = createContext(false);
const KEY = "alitas_cart_v1";

const load = () => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return normalizeCart(v);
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
  const currentItems = useRef(items);
  const commit = useCallback((next) => { currentItems.current = next; setItems(next); }, []);
  const [open, setOpenState] = useState(false);
  const [cartActive, setCartActive] = useState(false);
  const openRef = useRef(false);
  const triggerRef = useRef(null);
  const restorePending = useRef(false);
  const [bump, setBump] = useState(0);
  const [flights, setFlights] = useState([]);
  const setOpen = useCallback((next, trigger) => {
    if (next === openRef.current) return;
    openRef.current = next;
    if (next) {
      triggerRef.current = trigger instanceof HTMLElement ? trigger : document.activeElement;
      restorePending.current = true;
      toast.dismiss();
      setFlights([]);
      setCartActive(true);
    }
    setOpenState(next);
  }, []);
  const finishClose = useCallback(() => {
    if (openRef.current) return;
    setCartActive(false);
  }, []);
  useEffect(() => {
    if (cartActive || !restorePending.current) return;
    restorePending.current = false;
    const raf = requestAnimationFrame(() => {
      if (openRef.current || document.querySelector("[data-overlay-active]")) return;
      const previous = triggerRef.current;
      const fallback = document.querySelector("[data-testid=cart-drawer-trigger]");
      const target = previous?.isConnected && previous.getClientRects().length && !previous.closest("[inert]") && previous !== document.body ? previous : fallback;
      target?.focus({preventScroll:true});
    });
    return () => cancelAnimationFrame(raf);
  }, [cartActive]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items.map(({ id, qty }) => ({ id, qty }))));
    } catch {
      /* storage blocked */
    }
  }, [items]);

  const add = useCallback((p) => {
    const prev = currentItems.current;
    const next = changeCart(prev, p.id, 1);
    if (summarizeCart(next).count === summarizeCart(prev).count) {
      toast.error("Limite de produtos atingido.", { id: "alitas-cart-feedback" });
      return false;
    }
    commit(next);
    sfx.sizzle();
    toast(`${p.name} no pedido`, {
      id: "alitas-cart-feedback",
      description: p.price != null ? formatMT(p.price) : "Preço a confirmar pela loja",
      action: { label: "Ver pedido", onClick: () => setOpen(true) },
      duration: 2200,
    });
    return true;
  }, [commit, setOpen]);

  const fly = useCallback(
    (el, p) => {
      if (!add(p)) return false;
      const target = visibleCartTarget();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!el || !target || reduce) {
        setBump((b) => b + 1);
        return true;
      }
      const r = el.getBoundingClientRect();
      setFlights((f) => [
        ...f.slice(-11),
        {
          key: `${p.id}-${performance.now()}`,
          img: p.img,
          from: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
          to: { x: target.left + target.width / 2, y: target.top + target.height / 2 },
        },
      ]);
      return true;
    },
    [add],
  );

  const land = useCallback((key) => {
    setFlights((f) => f.filter((x) => x.key !== key));
    setBump((b) => b + 1);
    sfx.spark();
  }, []);

  const adjustQty = useCallback((id, delta) => commit(changeCart(currentItems.current, id, delta)), [commit]);
  const clear = useCallback(() => commit([]), [commit]);
  const summary = useMemo(() => summarizeCart(items), [items]);
  const quantities = useMemo(() => new Map(items.map(row=>[row.id,row.qty])), [items]);
  const canAdd = useCallback((id) => (quantities.get(id) ?? 0) < MAX_QUANTITY && summary.count < MAX_CART_ITEMS, [quantities, summary.count]);

  const value = useMemo(() => {
    return { items, open, cartActive, setOpen, finishClose, fly, adjustQty, clear, canAdd, ...summary };
  }, [items, open, cartActive, setOpen, finishClose, fly, adjustQty, clear, canAdd, summary]);
  const flightValue = useMemo(() => ({ flights, land }), [flights, land]);
  const actions = useMemo(() => ({ fly, canAdd }), [fly, canAdd]);

  return <CartActiveContext.Provider value={cartActive}><CartContext.Provider value={value}><CartActionsContext.Provider value={actions}><CartBumpContext.Provider value={bump}><CartFlightsContext.Provider value={flightValue}>{children}</CartFlightsContext.Provider></CartBumpContext.Provider></CartActionsContext.Provider></CartContext.Provider></CartActiveContext.Provider>;
}

export const useCart = () => useContext(CartContext);

export const useCartFlights = () => useContext(CartFlightsContext);
export const useCartBump = () => useContext(CartBumpContext);
export const useCartActions = () => useContext(CartActionsContext);

export const useCartActive = () => useContext(CartActiveContext);
