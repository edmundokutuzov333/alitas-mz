import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Bike, Minus, Plus, Store, Trash2, X } from "lucide-react";
import { STORES } from "@/data/brand";
import { useCart } from "@/context/CartContext";
import { ChiliIcon, WhatsAppIcon } from "@/components/icons";
import { formatMT } from "@/lib/format";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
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
  const { items, open, setOpen, setQty, clear, count, subtotal, pending } = useCart();
  const now = useMaputoNow();
  const [storeId, setStoreId] = useState(STORES[0].id);
  const [mode, setMode] = useState("delivery");
  const [form, setForm] = useState({ name: "", bairro: "", address: "", notes: "" });
  const [preview, setPreview] = useState(false);
  const closeRef = useRef(null);
  const store = STORES.find((s) => s.id === storeId) ?? STORES[0];

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    closeRef.current?.focus();
    const key = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      prev?.focus?.();
    };
  }, [open, setOpen]);

  const missing = !form.name.trim() || (mode === "delivery" && (!form.bairro.trim() || !form.address.trim()));
  const message = useMemo(() => buildOrderMessage({ items, store, mode, ...form }), [items, store, mode, form]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="scrim" className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="O teu pedido"
            data-testid="cart-drawer"
            data-lenis-prevent
            className="fixed inset-y-0 right-0 z-[80] flex w-full max-w-[480px] flex-col border-l border-white/10 bg-asphalt text-white"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <h2 className="font-display text-4xl font-black uppercase italic leading-none">
                O teu pedido <span className="text-alitas-yellow">({count})</span>
              </h2>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Fechar pedido" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 hover:border-alitas-yellow hover:text-alitas-yellow" data-testid="cart-close">
                <X className="h-5 w-5" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <motion.div animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.08, 1] }} transition={{ repeat: Infinity, duration: 2.4 }}>
                  <ChiliIcon hot className="h-24 w-24" />
                </motion.div>
                <p className="font-display text-4xl font-black uppercase italic">Ainda sem fogo?</p>
                <p className="text-zinc-300">O teu pedido está vazio.</p>
                <button type="button" className="btn-fire" onClick={() => { setOpen(false); setTimeout(() => scrollToId("menu"), 50); }}>
                  Ver o menu
                </button>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 pb-8">
                <ul className="mt-4 flex flex-col gap-3">
                  <AnimatePresence initial={false}>
                    {items.map((i) => (
                      <motion.li key={i.id} layout initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60, height: 0 }} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-white/10 bg-asphalt-2 p-3" data-testid={`cart-item-${i.id}`}>
                        <img src={i.img} alt="" className="h-16 w-16 rounded-xl object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-display text-xl font-extrabold uppercase italic leading-tight">{i.name}</p>
                          <p className="text-sm text-alitas-yellow">{i.price != null ? formatMT(i.price * i.qty) : "Preço a confirmar"}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" aria-label={`Menos ${i.name}`} onClick={() => setQty(i.id, i.qty - 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 hover:border-alitas-red">
                            {i.qty === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
                          </button>
                          <span className="w-7 text-center font-mono" data-testid={`cart-qty-${i.id}`}>{i.qty}</span>
                          <button type="button" aria-label={`Mais ${i.name}`} onClick={() => setQty(i.id, i.qty + 1)} className="grid h-9 w-9 place-items-center rounded-full border border-white/20 hover:border-alitas-yellow">
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="mt-4 flex items-end justify-between">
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
                        <button key={s.id} type="button" aria-pressed={s.id === storeId} onClick={() => setStoreId(s.id)} className={`rounded-xl border p-3 text-left transition-colors ${s.id === storeId ? "border-alitas-yellow bg-alitas-yellow/10" : "border-white/15 hover:border-white/40"}`}>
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
                    <input className={field} value={form.name} onChange={set("name")} autoComplete="name" />
                  </label>
                  {mode === "delivery" && (
                    <>
                      <label className="mt-3 block text-sm text-zinc-300">
                        Bairro
                        <input className={field} value={form.bairro} onChange={set("bairro")} />
                      </label>
                      <label className="mt-3 block text-sm text-zinc-300">
                        Morada / ponto de referência
                        <input className={field} value={form.address} onChange={set("address")} autoComplete="street-address" />
                      </label>
                    </>
                  )}
                  <label className="mt-3 block text-sm text-zinc-300">
                    Observações (opcional)
                    <textarea className={`${field} min-h-[80px]`} value={form.notes} onChange={set("notes")} />
                  </label>
                </Step>

                <button type="button" onClick={() => setPreview((v) => !v)} className="mt-6 font-mono text-xs tracking-[0.2em] text-alitas-yellow" aria-expanded={preview}>
                  {preview ? "ESCONDER" : "PRÉ-VISUALIZAR"} MENSAGEM
                </button>
                <AnimatePresence>
                  {preview && (
                    <motion.pre initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mt-3 overflow-hidden whitespace-pre-wrap rounded-xl bg-[#0b3b2e] p-4 font-sans text-sm text-zinc-100" data-testid="cart-preview">
                      {message}
                    </motion.pre>
                  )}
                </AnimatePresence>
              </div>
            )}

            {items.length > 0 && (
              <footer className="border-t border-white/10 px-6 py-4">
                <a
                  href={missing ? undefined : waLink(store.whatsapp, message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={missing}
                  onClick={(e) => missing && e.preventDefault()}
                  data-testid="cart-send"
                  className={`flex h-14 w-full items-center justify-center gap-3 rounded-full font-display text-2xl font-black uppercase italic transition-colors ${missing ? "cursor-not-allowed bg-white/10 text-zinc-500" : "bg-[#25D366] text-asphalt hover:bg-alitas-yellow"}`}
                >
                  <WhatsAppIcon className="h-6 w-6" /> Enviar pedido <ArrowUpRight className="h-5 w-5" />
                </a>
                <p className="mt-2 text-center text-xs text-zinc-400">
                  {missing ? "Preenche o nome" + (mode === "delivery" ? ", bairro e morada" : "") + " para enviar." : `Abre o WhatsApp da ${store.name} com a mensagem pronta. O pedido só segue quando carregares em enviar.`}
                </p>
              </footer>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
