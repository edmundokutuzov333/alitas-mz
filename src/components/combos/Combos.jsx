import { imageProps } from "@/lib/media";
import { memo, useRef, useSyncExternalStore } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useState } from "react";
import { ArrowDown, Plus } from "lucide-react";
import { COMBOS } from "@/data/brand";
import { useCartActions } from "@/context/CartContext";
import { StarIcon } from "@/components/icons";
import { formatMT } from "@/lib/format";

const ease = [0.16, 1, 0.3, 1];
const desktopQuery = "(min-width: 1024px)";
const subscribeDesktop = callback => { const media = window.matchMedia(desktopQuery); media.addEventListener("change", callback); return () => media.removeEventListener("change", callback); };
const getDesktop = () => window.matchMedia(desktopQuery).matches;
const getServerDesktop = () => false;

function IngredientLayer({ l, i, progress }) {
  return (<motion.figure
          
          className="absolute w-[44%] overflow-hidden rounded-2xl border-2 border-alitas-yellow bg-asphalt-2 shadow-[0_20px_50px_rgba(0,0,0,.7)]"
          style={{
            left: i === 1 ? "auto" : "-12%",
            right: i === 1 ? "-12%" : "auto",
            top: `${14 + i * 28}%`,
            x: useTransform(progress, [0, 0.5, 1], [0, i === 1 ? 30 : -30, 0]),
            y: useTransform(progress, [0, 1], [60 - i * 10, -40 + i * 10]),
            rotate: useTransform(progress, [0, 1], [i % 2 ? 12 : -12, i % 2 ? -4 : 4]),
          }}
        >
          <img {...imageProps(l.img, "(min-width: 640px) 185px, 28vw", 320)} loading="lazy" decoding="async" alt={l.alt} className="aspect-square w-full object-cover" />
          <figcaption className="bg-asphalt px-2 py-1 text-center font-display text-sm font-extrabold uppercase italic text-alitas-yellow">{l.label}</figcaption>
        </motion.figure>);
}

function Layers({ combo, progress }) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-[78%] max-w-[420px]" style={{ perspective: 1200 }}>
      <motion.img
        {...imageProps(combo.poster, "(min-width: 640px) 420px, 70vw", 640)}
        loading="lazy" decoding="async"
        alt={`Cartaz oficial do ${combo.title.join(" ")} do Alitas`}
        className="absolute inset-0 h-full w-full rounded-[2rem] border-[3px] border-asphalt object-cover shadow-[0_40px_80px_-20px_rgba(0,0,0,.85)]"
        style={{ rotate: useTransform(progress, [0, 1], [-6, 4]), scale: useTransform(progress, [0, 0.5, 1], [0.92, 1, 0.96]) }}
      />
      {combo.layers.map((l, i) => <IngredientLayer key={l.label} l={l} i={i} progress={progress} />)}
    </div>
  );
}

function ComboPanel({ combo, index, globalProgress }) {
  const progress = useTransform(globalProgress, [index / COMBOS.length, (index + 1) / COMBOS.length], [0, 1]);
  const { fly, canAdd } = useCartActions();
  const red = combo.theme === "red";
  const item = { id: combo.id, name: combo.title.join(" "), price: combo.price, img: combo.poster };
  return (
    <div className="relative mx-auto grid h-full w-full max-w-[1440px] items-center gap-10 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:py-0">
      <div className="relative z-10">
        <p className="font-mono text-xs tracking-[0.3em] text-alitas-yellow">
          COMBO EM DESTAQUE · 0{index + 1}/0{COMBOS.length}
        </p>
        {combo.badge && <span className="mt-4 inline-block -rotate-6 rounded-md bg-alitas-yellow px-3 py-1 font-display text-xl font-black uppercase italic text-asphalt shadow-[3px_3px_0_#E6261F]">{combo.badge}</span>}
        <h2 className="mt-4 font-display text-[clamp(3.2rem,12vw,8.5rem)] font-black uppercase italic leading-[0.84]">
          <motion.span className={`block ${red ? "text-alitas-red" : "text-alitas-cream"}`} initial={{ x: -80, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, ease }}>
            {combo.title[0]}
          </motion.span>
          <motion.span className="block text-alitas-yellow" initial={{ x: 80, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.8, delay: 0.1, ease }}>
            {combo.title[1]}
          </motion.span>
        </h2>
        <ul className="mt-8 flex flex-col gap-3">
          {combo.items.map((it, i) => (
            <motion.li key={it.label} className="flex items-center gap-4" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ delay: 0.2 + i * 0.1, duration: 0.5, ease }}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-alitas-red font-display text-2xl font-black italic text-white">{it.qty}×</span>
              <span className="font-display text-3xl font-extrabold uppercase italic leading-none">
                {it.label} {it.note && <span className="text-lg text-zinc-400">{it.note}</span>}
              </span>
            </motion.li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <p className="font-display text-7xl font-black italic leading-none text-alitas-yellow drop-shadow-[0_0_24px_rgba(255,212,0,.35)]" data-testid={`combo-price-${combo.id}`}>
            {combo.price} <span className="text-3xl">MT</span>
          </p>
          <motion.button
            type="button"
            data-testid={`combo-add-${combo.id}`}
            whileTap={{ scale: 0.93 }}
            whileHover={{ scale: 1.04 }}
            onClick={(e) => fly(e.currentTarget, item)}
            disabled={!canAdd(item.id)}
            aria-label={`Adicionar ${item.name} ao pedido (${formatMT(combo.price)})`}
            className="btn-fire"
          >
            <Plus className="h-5 w-5" /> {canAdd(item.id) ? "Adicionar ao pedido" : "Limite atingido"}
          </motion.button>
        </div>
      </div>
      <Layers combo={combo} progress={progress} />
    </div>
  );
}

function Combos() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const reduced = useReducedMotion();
  const desktop = useSyncExternalStore(subscribeDesktop, getDesktop, getServerDesktop) && !reduced;
  const x = useTransform(smooth, [0.1, 0.9], ["0%", `-${((COMBOS.length - 1) / COMBOS.length) * 100}%`]);
  const bar = useTransform(smooth, [0, 1], [0, 1]);
  const [current, setCurrent] = useState(0);
  const previous = useRef(0);
  useMotionValueEvent(smooth, "change", (v) => { const next = Math.max(0,Math.min(COMBOS.length - 1, Math.round(v * (COMBOS.length - 1)))); if(next !== previous.current){previous.current=next;setCurrent(next);} });

  return (
    <section ref={ref} className={desktop ? "relative lg:h-[260vh]" : "relative"} id="combos" aria-label="Combos em destaque">
      <div className="halftone pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />
      {/* Desktop: pinned horizontal track driven by scroll */}
      {desktop && <div data-testid="combos-desktop-track" className="sticky top-0 h-screen overflow-hidden">
        <motion.div className="flex h-full" style={{ x, width: `${COMBOS.length * 100}%` }}>
          {COMBOS.map((c, i) => (
            <div key={c.id} className="h-full shrink-0 pt-16" style={{ width: `${100 / COMBOS.length}%` }}>
              <ComboPanel combo={c} index={i} globalProgress={smooth} />
            </div>
          ))}
        </motion.div>
        <div className="absolute inset-x-8 bottom-8 flex items-center gap-4 font-mono text-xs tracking-[0.25em] text-zinc-400">
          <span>0{current + 1} / 0{COMBOS.length}</span>
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full origin-left bg-alitas-yellow" style={{ scaleX: bar }} />
          </div>
          <span className="flex items-center gap-2">
            CONTINUA A DESCER <ArrowDown className="h-4 w-4 animate-bounce text-alitas-yellow" />
          </span>
        </div>
      </div>}
      {/* Only the active layout is mounted; no duplicated cards or motion subscriptions. */}
      {!desktop && <div data-testid="combos-stacked-track">
        {COMBOS.map((c, i) => (
          <div key={c.id} className="relative">
            <ComboPanel combo={c} index={i} globalProgress={smooth} />
            {i < COMBOS.length - 1 && <StarIcon className="mx-auto h-8 w-8 text-alitas-red" />}
          </div>
        ))}
      </div>}
    </section>
  );
}

export default memo(Combos);
