import { imageProps, MENU_SIZES } from "@/lib/media";
import { memo, useEffect, useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { useCartActions } from "@/context/CartContext";
import { CAT_LABEL } from "@/data/brand";
import { SpiceMeter } from "./SpiceMeter";

const ease = [0.16, 1, 0.3, 1];

function Price({ price, id }) {
  if (price != null) {
    return (
      <p className="font-display text-4xl font-black italic leading-none text-alitas-yellow" data-testid={`menu-item-price-${id}`}>
        {price} <span className="text-xl">MT</span>
      </p>
    );
  }
  return (
    <p className="rounded-full border border-dashed border-white/30 px-3 py-1.5 font-mono text-xs text-zinc-300" data-testid={`menu-item-price-${id}`}>
      [preço a confirmar]
    </p>
  );
}

function AddButton({ item }) {
  const { fly, canAdd } = useCartActions();
  const available = canAdd(item.id);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return undefined;
    const t = setTimeout(() => setAdded(false), 1300);
    return () => clearTimeout(t);
  }, [added]);
  const onAdd = (e) => {
    if (fly(e.currentTarget, item)) setAdded(true);
  };
  return (
    <motion.button
      type="button"
      data-testid={`menu-item-add-${item.id}`}
      onClick={onAdd}
      disabled={!available}
      aria-label={available ? `Adicionar ${item.name} ao pedido` : `Limite atingido: ${item.name}`}
      whileTap={{ scale: 0.92 }}
      className={`alitas-product-add relative inline-flex h-12 shrink-0 items-center gap-2 overflow-hidden rounded-full px-5 font-display text-lg font-extrabold uppercase italic tracking-wide transition-colors ${
        added ? "bg-alitas-yellow text-asphalt" : "bg-alitas-red text-white hover:bg-[#ff3b2f]"
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={added ? "ok" : "add"} className="flex items-center gap-2" initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -22, opacity: 0 }} transition={{ duration: 0.25 }}>
          {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          {!available ? "Limite atingido" : added ? "Adicionado" : "Adicionar"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

export const MenuCard = memo(function MenuCard({ item, index }) {
  const present = useIsPresent();
  return (
    <motion.article
      layout="position"
      inert={!present ? true : undefined}
      aria-hidden={!present ? true : undefined}
      style={!present ? {pointerEvents:"none"} : undefined}
      data-testid={`menu-item-${item.id}`}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.55, delay: Math.min(index, 8) * 0.05, ease }}
      className="alitas-menu-product group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-asphalt-2 transition-colors duration-300 hover:border-alitas-yellow/60"
    >
      <div className="alitas-product-window relative aspect-[4/3] overflow-hidden">
        <img {...imageProps(item.img, MENU_SIZES)} alt={item.alt} loading="lazy" decoding="async" className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 ${item.poster ? "object-top" : ""}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-asphalt-2 via-transparent to-transparent" aria-hidden="true" />
        {item.badge && (
          <span className="absolute left-4 top-4 -rotate-6 rounded-md bg-alitas-yellow px-3 py-1 font-display text-lg font-black uppercase italic text-asphalt shadow-[3px_3px_0_#E6261F]">{item.badge}</span>
        )}
        {item.illustrative && <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs text-zinc-200">Foto ilustrativa</span>}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-alitas-yellow">{CAT_LABEL[item.cat]}</p>
          <h3 className="mt-1 font-display text-4xl font-black uppercase italic leading-none">{item.name}</h3>
          <p className="mt-2 text-sm text-zinc-300">{item.desc}</p>
        </div>
        {item.spice > 0 && <SpiceMeter level={item.spice} />}
        <div className="alitas-menu-actions mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <Price price={item.price} id={item.id} />
          <AddButton item={item} />
        </div>
      </div>
    </motion.article>
  );
});
