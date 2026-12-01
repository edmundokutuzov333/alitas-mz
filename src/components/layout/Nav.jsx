import { BRAND_MEDIA, imageProps } from "@/lib/media";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Menu as MenuIcon, ShoppingBag } from "lucide-react";
import { useCart, useCartBump } from "@/context/CartContext";
import { scrollToId } from "@/lib/scroll";
import { SoundToggle } from "./SoundToggle";
import { MobileMenu } from "./MobileMenu";

export const NAV_LINKS = [
  { id: "combos", label: "Combos" },
  { id: "menu", label: "Menu" },
  { id: "lojas", label: "Lojas" },
  { id: "delivery", label: "Delivery" },
  { id: "halal", label: "Halal" },
  { id: "social", label: "Social" },
];

function CartButton() {
  const { count, setOpen } = useCart();
  const bump = useCartBump();
  return (
    <button
      type="button"
      data-cart-target
      data-testid="cart-drawer-trigger"
      onClick={(event) => setOpen(true, event.currentTarget)}
      aria-label={`Abrir pedido (${count} itens)`}
      className="relative grid h-11 w-11 place-items-center rounded-full bg-alitas-yellow text-asphalt transition-transform hover:scale-105"
    >
      <motion.span key={bump} initial={bump ? { scale: 1.6, rotate: -18 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 12 }}>
        <ShoppingBag className="h-5 w-5" />
      </motion.span>
      {count > 0 && (
        <motion.span
          key={`c-${count}`}
          data-testid="cart-count-badge"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-alitas-red px-1.5 font-mono text-xs font-bold text-white ring-2 ring-asphalt"
        >
          {count}
        </motion.span>
      )}
    </button>
  );
}

export default function Nav({ menuOpen, menuActive, setMenuOpen, finishMenuClose, blocked }) {
  const pendingNav = useRef(null);
  const hadMenu = useRef(false);
  const menuTrigger = useRef(null);
  const logo = useRef(null);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    let last;
    const on = () => {const next=window.scrollY>40;if(next!==last){last=next;setSolid(next);}};
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const resize = () => { if (query.matches && menuOpen) setMenuOpen(false); };
    resize();
    query.addEventListener("change", resize);
    return () => query.removeEventListener("change", resize);
  }, [menuOpen, setMenuOpen]);

  useEffect(() => {
    if (menuActive) { hadMenu.current = true; return; }
    if (!hadMenu.current) return;
    hadMenu.current = false;
    const id = pendingNav.current;
    pendingNav.current = null;
    const raf = requestAnimationFrame(() => {
      if (id) scrollToId(id);
      else {
        const target = menuTrigger.current?.getClientRects().length ? menuTrigger.current : logo.current;
        target?.focus({preventScroll:true});
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [menuActive]);

  const go = (id) => {
    if (menuActive) { pendingNav.current = id; setMenuOpen(false); }
    else requestAnimationFrame(() => scrollToId(id));
  };

  return (
    <>
    <header
      data-testid="site-header"
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        solid ? "border-b border-white/10 bg-asphalt/80 backdrop-blur-xl" : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav inert={blocked || menuActive ? true : undefined} aria-hidden={blocked || menuActive ? true : undefined} className="alitas-nav-row mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:h-20 sm:px-8" aria-label="Principal">
        <button ref={logo} type="button" onClick={() => go("top")} data-testid="nav-logo" aria-label="Voltar ao início" className="alitas-nav-brand shrink-0">
          <img {...imageProps(BRAND_MEDIA.logo, "(min-width: 640px) 120px, 90px", 160)} alt="Alitas — Las Mejores Alitas Picantes" className="h-9 w-auto sm:h-12" />
        </button>
        <ul className="alitas-nav-links hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <button
                type="button"
                data-testid={`nav-link-${l.id}`}
                onClick={() => go(l.id)}
                className="group relative px-3 py-2 font-display text-lg font-bold uppercase tracking-[0.12em] text-zinc-200 transition-colors hover:text-alitas-yellow xl:px-4"
              >
                {l.label}
                <span className="absolute inset-x-3 bottom-1 h-[2px] origin-left scale-x-0 bg-alitas-red transition-transform duration-300 group-hover:scale-x-100" />
              </button>
            </li>
          ))}
        </ul>
        <div className="alitas-nav-actions flex items-center gap-2">
          <SoundToggle />
          <CartButton />
          <button
            type="button"
            ref={menuTrigger}
            data-testid="nav-mobile-menu-button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Abrir menu"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
        </div>
      </nav>
    </header>
    <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onExitComplete={finishMenuClose} go={go} links={NAV_LINKS} />
    </>
  );
}
