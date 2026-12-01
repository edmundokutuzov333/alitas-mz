import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, UtensilsCrossed } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { scrollToId } from "@/lib/scroll";

export default function MobileDock() {
  const { count, cartActive, setOpen } = useCart();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let last;
    const on = () => {const next=window.scrollY>window.innerHeight*0.8;if(next!==last){last=next;setShow(next);}};
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on, {passive:true});
    return () => {window.removeEventListener("scroll", on);window.removeEventListener("resize", on);};
  }, []);

  return (
    <AnimatePresence>
      {show && !cartActive && (
        <motion.div
          data-testid="mobile-dock"
          className="alitas-mobile-dock fixed inset-x-3 bottom-3 z-40 flex gap-2 rounded-full border border-white/10 bg-asphalt/90 p-2 backdrop-blur-xl md:hidden"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        >
          <button type="button" data-testid="mobile-dock-menu" onClick={() => scrollToId("menu")} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border border-white/15 font-display text-lg font-extrabold uppercase italic text-white">
            <UtensilsCrossed className="h-5 w-5" /> Menu
          </button>
          <button type="button" data-cart-target data-testid="mobile-dock-cart" onClick={(event) => setOpen(true, event.currentTarget)} className="flex h-12 flex-[1.4] items-center justify-center gap-2 rounded-full bg-alitas-red font-display text-lg font-extrabold uppercase italic text-white">
            <ShoppingBag className="h-5 w-5" /> Pedido {count > 0 && <span className="rounded-full bg-alitas-yellow px-2 font-mono text-xs text-asphalt">{count}</span>}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
