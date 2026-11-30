import { useEffect, useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDownRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { scrollToId } from "@/lib/scroll";
import { BoltIcon } from "@/components/icons";
import { MagneticButton } from "@/components/fx/MagneticButton";
import { FlameTrail } from "@/components/fx/FlameTrail";
import { HeroTitle } from "./HeroTitle";
import { ChefCard } from "./ChefCard";
import { HeroDecor } from "./HeroDecor";
import { OpenNow } from "./OpenNow";

const ease = [0.16, 1, 0.3, 1];
const clamp = (v) => Math.max(-0.5, Math.min(0.5, v));

function useTilt(ref) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return undefined;
    const on = (e) => {
      if (e.gamma == null) return;
      mx.set(clamp(e.gamma / 60));
      my.set(clamp((e.beta - 45) / 60));
    };
    window.addEventListener("deviceorientation", on);
    return () => window.removeEventListener("deviceorientation", on);
  }, [mx, my]);

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    ref.current.style.setProperty("--mx", `${e.clientX - r.left}px`);
    ref.current.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return { sx, sy, onPointerMove };
}

function Fade({ ready, delay, children, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }} transition={{ duration: 0.8, delay: ready ? delay : 0, ease }}>
      {children}
    </motion.div>
  );
}

export default function Hero({ ready }) {
  const ref = useRef(null);
  const { count, setOpen } = useCart();
  const { sx, sy, onPointerMove } = useTilt(ref);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const cardY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const order = () => (count > 0 ? setOpen(true) : scrollToId("menu"));

  return (
    <section id="top" ref={ref} onPointerMove={onPointerMove} data-testid="hero-section" className="relative overflow-hidden pb-24 pt-24 sm:pt-28 lg:min-h-[100svh] lg:pb-16">
      <div className="alitas-heat-horizon" aria-hidden="true"><i/><i/><i/></div>
      <div className="hero-spot pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="halftone pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" aria-hidden="true" />
      <HeroDecor sx={sx} sy={sy} />
      <FlameTrail hostRef={ref} />

      <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <motion.div style={{ y: titleY }} className="lg:col-span-7">
          <Fade ready={ready} delay={0} className="mb-5 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-zinc-300">
            <BoltIcon className="h-4 w-3 text-alitas-red" /> MAPUTO · MATOLA · CERTIFICADO HALAL
          </Fade>
          <HeroTitle ready={ready} />
          <Fade ready={ready} delay={0.5}>
            <p className="mt-7 max-w-xl text-base text-zinc-300 sm:text-lg">
              Alitas, burgers, burritos e combos com fogo a sério. Escolhe, monta o teu pedido e envia direto para a loja pelo WhatsApp — <span className="font-semibold text-white">Delivery ON.</span>
            </p>
          </Fade>
          <Fade ready={ready} delay={0.62} className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <MagneticButton testid="hero-order-now-button" onClick={order} className="btn-fire w-full sm:w-auto">
              <BoltIcon className="h-5 w-4 text-alitas-yellow" /> Pedir agora · Delivery ON
            </MagneticButton>
            <MagneticButton testid="hero-view-menu-button" onClick={() => scrollToId("menu")} className="btn-ghost w-full sm:w-auto">
              Ver o menu <ArrowDownRight className="h-5 w-5" />
            </MagneticButton>
          </Fade>
          <Fade ready={ready} delay={0.74} className="mt-6">
            <OpenNow />
          </Fade>
        </motion.div>

        <motion.div style={{ y: cardY }} className="lg:col-span-5">
          <ChefCard sx={sx} sy={sy} ready={ready} />
        </motion.div>
      </div>

      <motion.div
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-xs tracking-[0.3em] text-zinc-400 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: ready ? 1 : 0 }}
        transition={{ delay: 1.2 }}
        aria-hidden="true"
      >
        DESCE · O FOGO CONTINUA
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-alitas-yellow" animate={{ y: ["-100%", "200%"] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />
        </span>
      </motion.div>
    </section>
  );
}
