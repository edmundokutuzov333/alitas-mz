import { imageProps } from "@/lib/media";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { MAX_QUANTITY, MAX_CART_ITEMS } from "@/lib/catalog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Bike, Minus, Plus, Store, Trash2, X } from "lucide-react";
import { STORES } from "@/data/brand";
import { useCart } from "@/context/CartContext";
import { ChiliIcon, WhatsAppIcon } from "@/components/icons";
import { formatMT } from "@/lib/format";
import { buildOrderMessage } from "@/lib/whatsapp";
import { storeStatus } from "@/lib/hours";
import { useMaputoNow } from "@/hooks/useMaputoNow";
import { scrollToId } from "@/lib/scroll";

const field = "mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-alitas-yellow focus:outline-none";

function Step({ n, title, children }) {
  return (
    <fieldset className="mt-7">
      <legend className="font-display text-2xl font-black uppercase italic">
        <span className="text-alitas-yellow">{n}</span> {title}
      </legend>
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

export default function CartDrawer() {
  const { items, open, cartActive, setOpen, finishClose, adjustQty, clear, count, subtotal, pending } = useCart();
  const now = useMaputoNow();
  const reduce = useReducedMotion();
  const [storeId, setStoreId] = useState(STORES[0].id);
  const [mode, setMode] = useState("delivery");
  const [form, setForm] = useState({ name: "", bairro: "", address: "", notes: "" });
  const [preview, setPreview] = useState(false);
  const dialogRef = useRef(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [quote, setPrepared] = useState(null);
  const requestRef = useRef(null);
  const returnToMenu = useRef(false);
  const afterClose = () => {
    finishClose();
    if (returnToMenu.current) {returnToMenu.current=false; requestAnimationFrame(()=>requestAnimationFrame(()=>scrollToId("menu")));}
  };
  const store = STORES.find((s) => s.id === storeId) ?? STORES[0];

  useDialogFocus(open, dialogRef, () => setOpen(false), { restore: false });
  useEffect(() => {
    if (!cartActive) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const root = document.documentElement;
      if (Math.abs(viewport.scale - 1) > 0.02) { root.style.removeProperty("--alitas-drawer-height"); root.style.removeProperty("--alitas-drawer-top"); return; }
      root.style.setProperty("--alitas-drawer-height", viewport.height + "px");
      root.style.setProperty("--alitas-drawer-top", viewport.offsetTop + "px");
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => { viewport.removeEventListener("resize",update); viewport.removeEventListener("scroll",update); document.documentElement.style.removeProperty("--alitas-drawer-height"); document.documentElement.style.removeProperty("--alitas-drawer-top"); };
  }, [cartActive]);
  const payload = useMemo(() => ({ items: items.map(({ id, qty }) => ({ id, qty })), storeId, mode, ...form }), [items, storeId, mode, form]);
  const prepared = quote?.payload === payload ? quote.data : null;
  useEffect(() => {
    setPrepared(null);
    setError("");
    setSending(false);
    return () => { const old = requestRef.current; requestRef.current = null; old?.abort(); };
  }, [payload, open]);
  const prepare = async () => {
    if (requestRef.current && !requestRef.current.signal.aborted) requestRef.current.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setSending(true);
    setError("");
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/api/order/prepare", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: controller.signal });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível validar o pedido.");
      if (typeof data.url !== "string" || !data.url.startsWith("https://wa.me/")) throw new Error("Resposta inválida.");
      if (!controller.signal.aborted) setPrepared({ payload, data });
    } catch (e) {
      if (requestRef.current === controller) setError(controller.signal.aborted ? "A ligação demorou demasiado. Tenta novamente." : e.message);
    } finally {
      clearTimeout(timer);
      if (requestRef.current === controller) { requestRef.current = null; setSending(false); }
    }
  };

  const missing = !form.name.trim() || (mode === "delivery" && (!form.bairro.trim() || !form.address.trim()));
  const message = useMemo(() => buildOrderMessage({ items, store, mode, ...form }), [items, store, mode, form]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AnimatePresence onExitComplete={afterClose}>
      {open && (
        <>
          <motion.div key="scrim" data-testid="cart-scrim" aria-hidden="true" className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            key="drawer"
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="O teu pedido"
            data-testid="cart-drawer"
            data-lenis-prevent
            className="alitas-order-drawer fixed inset-y-0 right-0 z-[80] flex w-full max-w-[480px] flex-col border-l border-white/10 bg-asphalt text-white"
            initial={reduce ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduce ? { opacity: 0 } : { x: "100%" }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 32 }}
          >
            <header className="alitas-order-header flex items-center justify-between border-b border-white/10 px-6 py-5">
              <h2 className="alitas-order-title font-display text-4xl font-black uppercase italic leading-none">
                O teu pedido <span className="text-alitas-yellow">({count})</span>
              </h2>
              <button data-dialog-initial type="button" onClick={() => setOpen(false)} aria-label="Fechar pedido" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-alitas-yellow hover:text-alitas-yellow" data-testid="cart-close">
                <X className="h-5 w-5" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <div className="alitas-empty-chili">
                  <ChiliIcon hot className="h-24 w-24" />
                </div>
                <p className="font-display text-4xl font-black uppercase italic">Ainda sem fogo?</p>
                <p className="text-zinc-300">O teu pedido está vazio.</p>
                <button type="button" className="btn-fire" onClick={() => { returnToMenu.current=true; setOpen(false); }}>
                  Ver o menu
                </button>
              </div>
            ) : (
              <div data-testid="cart-scroll-region" className="alitas-order-body min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-8">
                <ul className="mt-4 flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li key={i.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60, height: 0 }} className="alitas-order-row grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-white/10 bg-asphalt-2 p-3" data-testid={`cart-item-${i.id}`}>
                        <img {...imageProps(i.img, "64px", 320)} decoding="async" alt="" className="h-16 w-16 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="alitas-order-name font-display text-xl font-extrabold uppercase italic leading-tight">{i.name}</p>
                          <p className="text-sm text-alitas-yellow">{i.price != null ? formatMT(i.price * i.qty) : "Preço a confirmar"}</p>
                        </div>
                        <div className="alitas-order-quantity flex items-center gap-1">
                          <button type="button" aria-label={`Menos ${i.name}`} onClick={() => adjustQty(i.id, -1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 hover:border-alitas-red">
                            {i.qty === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                          </button>
                          <span className="w-7 text-center font-mono" data-testid={`cart-qty-${i.id}`}>{i.qty}</span>
                          <button type="button" aria-label={`Mais ${i.name}`} disabled={i.qty >= MAX_QUANTITY || count >= MAX_CART_ITEMS} onClick={() => adjustQty(i.id, 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 hover:border-alitas-yellow">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="alitas-order-total mt-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs tracking-[0.2em] text-zinc-400">SUBTOTAL CONFIRMADO</p>
                    <motion.p key={subtotal} initial={{ scale: 1.25, color: "#FFD400" }} animate={{ scale: 1, color: "#FFFFFF" }} className="font-display text-4xl font-black italic" data-testid="cart-subtotal">
                      {formatMT(subtotal)}
                    </motion.p>
                    {pending > 0 && <p className="text-xs text-zinc-400">+ {pending} item(s) com preço a confirmar pela loja</p>}
                  </div>
                  <button type="button" onClick={clear} className="text-sm text-zinc-400 underline-offset-4 hover:text-alitas-red hover:underline">
                    Esvaziar pedido
                  </button>
                </div>

                <Step n="01" title="Escolhe a loja">
                  <div className="grid grid-cols-2 gap-2">
                    {STORES.map((s) => {
                      const st = storeStatus(s, now);
                      return (
                        <button key={s.id} data-testid={`cart-store-${s.id}`} type="button" aria-pressed={s.id === storeId} onClick={() => setStoreId(s.id)} className={`rounded-xl border p-3 text-left transition-colors ${s.id === storeId ? "border-alitas-yellow bg-alitas-yellow/10" : "border-white/15 hover:border-white/40"}`}>
                          <span className="block font-display text-lg font-extrabold uppercase italic leading-tight">{s.name}</span>
                          <span className={`text-xs ${st.state === "open" ? "text-alitas-yellow" : "text-zinc-400"}`}>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </Step>

                <Step n="02" title="Como queres receber?">
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "delivery", label: "Entrega", Icon: Bike },
                      { id: "pickup", label: "Levantamento", Icon: Store },
                    ].map(({ id, label, Icon }) => (
                      <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)} className={`flex items-center justify-center gap-2 rounded-xl border p-3 font-display text-lg font-extrabold uppercase italic ${mode === id ? "border-alitas-yellow bg-alitas-yellow text-asphalt" : "border-white/15"}`}>
                        <Icon className="h-5 w-5" /> {label}
                      </button>
                    ))}
                  </div>
                </Step>

                <Step n="03" title="Os teus dados">
                  <label className="block text-sm text-zinc-300">
                    Nome
                    <input required className={field} maxLength={100} value={form.name} onChange={set("name")} autoComplete="name" />
                  </label>
                  {mode === "delivery" && (
                    <>
                      <label className="mt-3 block text-sm text-zinc-300">
                        Bairro
                        <input required className={field} maxLength={100} autoComplete="address-level3" value={form.bairro} onChange={set("bairro")} />
                      </label>
                      <label className="mt-3 block text-sm text-zinc-300">
                        Morada / ponto de referência
                        <input required className={field} maxLength={250} value={form.address} onChange={set("address")} autoComplete="street-address" />
                      </label>
                    </>
                  )}
                  <label className="mt-3 block text-sm text-zinc-300">
                    Observações (opcional)
                    <textarea className={`${field} min-h-[80px]`} maxLength={300} value={form.notes} onChange={set("notes")} />
                  </label>
                </Step>

                <p className="mt-4 text-xs text-zinc-300">Os teus dados são usados apenas para preparar a mensagem à loja. Não são guardados pelo site. O pedido só é enviado quando confirmares no WhatsApp.</p>
                <button type="button" onClick={() => setPreview((v) => !v)} className="mt-6 font-mono text-xs tracking-[0.2em] text-alitas-yellow" aria-expanded={preview}>
                  {preview ? "ESCONDER" : "PRÉ-VISUALIZAR"} MENSAGEM
                </button>
                <AnimatePresence>
                  {preview && (
                    <motion.pre initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 overflow-hidden whitespace-pre-wrap rounded-xl bg-[#0b3b2e] p-4 font-sans text-sm text-zinc-100" data-testid="cart-preview">
                      {prepared?.message ?? message}
                    </motion.pre>
                  )}
                </AnimatePresence>
              </div>
            )}

            {items.length > 0 && (
              <footer className="alitas-order-footer border-t border-white/10 px-6 py-4">
                {prepared ? (
                  <a href={prepared.url} target="_blank" rel="noopener noreferrer" data-testid="cart-send"
                    className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#25D366] font-display text-2xl font-black uppercase italic text-asphalt hover:bg-alitas-yellow">
                    <WhatsAppIcon className="h-6 w-6" /> Abrir WhatsApp <ArrowUpRight className="h-5 w-5" />
                  </a>
                ) : (
                  <button type="button" disabled={missing || sending} onClick={prepare} data-testid="cart-validate"
                    className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-alitas-yellow font-display text-xl font-black uppercase italic text-asphalt disabled:opacity-40">
                    {sending ? "A validar pedido…" : "Confirmar pedido"}
                  </button>
                )}
                {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
                <p role="status" className="mt-2 text-center text-xs text-zinc-300">
                  {prepared ? "Pedido preparado. A loja confirma o preço final e a entrega no WhatsApp." : missing ? "Preenche os dados obrigatórios." : "Confirma os produtos e a loja antes de abrir o WhatsApp."}
                </p>
                {storeStatus(store, now).state !== "open" && <p className="mt-2 text-center text-xs text-alitas-yellow">Horário: {storeStatus(store, now).label}. A resposta depende da disponibilidade da loja.</p>}
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
